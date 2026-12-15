"use client";

import { useMemo, useState } from "react";
import {
  CalendarCheck,
  CalendarPlus,
  Lock,
  Printer,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { ACTIVITY_REGIONS, CURATED_ACTIVITIES } from "@/data/activities";
import { EVENT_DATE_ISO, INDEPENDENCE_DAY_ISO } from "@/data/event";
import { useLanguage } from "@/lib/i18n/context";
import type { ActivityId, ActivityRegionId } from "@/lib/i18n/types";

interface ItineraryBuilderProps {
  dayPlan: Record<string, ActivityId[]>;
  onUpdateDayPlan: (next: Record<string, ActivityId[]>) => void;
}

type PaceMode = "relaxed" | "balanced" | "immersive";

function buildDateRange(startIso: string, endIso: string): string[] {
  const start = new Date(`${startIso}T00:00:00Z`);
  const end = new Date(`${endIso}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
    return ["2027-03-25", "2027-03-26", "2027-03-27", "2027-03-28"];
  }
  const days: string[] = [];
  const cursor = new Date(start);
  let guard = 0;
  while (cursor <= end && guard < 10) {
    days.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    guard += 1;
  }
  if (!days.includes(EVENT_DATE_ISO)) {
    days.push(EVENT_DATE_ISO);
    days.sort();
  }
  return days;
}

export function ItineraryBuilder({
  dayPlan,
  onUpdateDayPlan,
}: ItineraryBuilderProps) {
  const { locale, t } = useLanguage();
  const [arrivalDate, setArrivalDate] = useState("2027-03-25");
  const [departureDate, setDepartureDate] = useState("2027-03-28");
  const [pace, setPace] = useState<PaceMode>("balanced");
  const [interests, setInterests] = useState<ActivityRegionId[]>([
    "sounion-riviera",
    "historic-athens",
    "gastronomy-wine",
  ]);

  const days = useMemo(
    () => buildDateRange(arrivalDate, departureDate),
    [arrivalDate, departureDate]
  );

  const totalSelected = useMemo(
    () => Object.values(dayPlan).reduce((sum, list) => sum + list.length, 0),
    [dayPlan]
  );

  const toggleInterest = (region: ActivityRegionId) => {
    setInterests((prev) =>
      prev.includes(region)
        ? prev.length > 1
          ? prev.filter((r) => r !== region)
          : prev
        : [...prev, region]
    );
  };

  const handleAutoCurate = () => {
    const pool = CURATED_ACTIVITIES.filter((a) => interests.includes(a.region));
    const perDay = pace === "relaxed" ? 1 : pace === "balanced" ? 2 : 3;
    const nextPlan: Record<string, ActivityId[]> = {};
    let idx = 0;

    for (const day of days) {
      const cap = day === EVENT_DATE_ISO ? Math.min(1, perDay) : perDay;
      const items: ActivityId[] = [];
      for (let slot = 0; slot < cap && pool.length > 0; slot += 1) {
        const candidate = pool[idx % pool.length];
        if (!items.includes(candidate.id)) {
          items.push(candidate.id);
        }
        idx += 1;
      }
      nextPlan[day] = items;
    }
    onUpdateDayPlan(nextPlan);
  };

  const addActivityToDay = (day: string, activityId: ActivityId) => {
    if (!activityId) return;
    const existing = dayPlan[day] ?? [];
    if (existing.includes(activityId)) return;
    onUpdateDayPlan({
      ...dayPlan,
      [day]: [...existing, activityId],
    });
  };

  const removeActivityFromDay = (day: string, activityId: ActivityId) => {
    const existing = dayPlan[day] ?? [];
    onUpdateDayPlan({
      ...dayPlan,
      [day]: existing.filter((id) => id !== activityId),
    });
  };

  const handleExportIcs = () => {
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Orion Estate//Athens Celebration 2027//EN",
      "BEGIN:VEVENT",
      "UID:orion-celebration-20270326@orion-estate",
      "DTSTAMP:20261213T120000Z",
      "DTSTART:20270326T140000Z",
      "DTEND:20270326T220000Z",
      `SUMMARY:${t.itinerary.lockedEventTitle}`,
      "LOCATION:Orion Estate (Ktima Orion)\\, 45th km New Athens-Lavrio Ave\\, Keratea 190 01\\, Greece",
      "DESCRIPTION:Secret Guest Arrival 16:00 EET | Surprise Reveal 17:30 EET | Strictly Confidential",
      "END:VEVENT",
    ];

    for (const day of days) {
      for (const actId of dayPlan[day] ?? []) {
        const compactDay = day.replaceAll("-", "");
        const copy = t.explore.activities[actId];
        lines.push(
          "BEGIN:VEVENT",
          `UID:${actId}-${compactDay}@orion-estate`,
          "DTSTAMP:20261213T120000Z",
          `DTSTART;VALUE=DATE:${compactDay}`,
          `SUMMARY:${copy.title}`,
          `DESCRIPTION:${copy.subtitle} - ${copy.insiderTip}`,
          "END:VEVENT"
        );
      }
    }

    lines.push("END:VCALENDAR");
    const blob = new Blob([lines.join("\r\n")], {
      type: "text/calendar;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "athens-spring-itinerary-2027.ics";
    link.click();
    URL.revokeObjectURL(url);
  };

  const formatDayHeader = (iso: string) => {
    const date = new Date(`${iso}T12:00:00Z`);
    return new Intl.DateTimeFormat(
      locale === "de" ? "de-DE" : locale === "fr" ? "fr-FR" : "en-US",
      {
        weekday: "long",
        month: "long",
        day: "numeric",
        timeZone: "UTC",
      }
    ).format(date);
  };

  return (
    <section
      id="itinerary"
      className="below-fold-section border-y border-stone bg-linen/70 py-16 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-olive">
              {t.itinerary.eyebrow}
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-aegean sm:text-5xl">
              {t.itinerary.heading}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
              {t.itinerary.subheading}
            </p>
          </div>

          <div className="no-print flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-full border border-stone bg-white px-4 py-2.5 text-xs font-semibold text-aegean transition hover:border-aegean cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5 text-olive" aria-hidden="true" />
              {t.itinerary.printButton}
            </button>
            <button
              type="button"
              onClick={handleExportIcs}
              className="inline-flex items-center gap-2 rounded-full bg-aegean px-4 py-2.5 text-xs font-semibold text-travertine transition hover:bg-aegean-deep cursor-pointer"
            >
              <CalendarPlus className="h-3.5 w-3.5 text-champagne" aria-hidden="true" />
              {t.itinerary.exportIcsButton}
            </button>
          </div>
        </div>

        {/* Planner Controls */}
        <div className="no-print mt-8 rounded-3xl border border-stone bg-white p-6 shadow-xs">
          <div className="grid gap-5 md:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-aegean">
                {t.itinerary.arrivalDateLabel}
              </label>
              <input
                type="date"
                suppressHydrationWarning
                min="2027-03-21"
                max="2027-03-26"
                value={arrivalDate}
                onChange={(e) => setArrivalDate(e.target.value)}
                className="w-full rounded-xl border border-stone bg-travertine px-3.5 py-2.5 text-sm text-aegean outline-none focus:border-aegean"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-aegean">
                {t.itinerary.departureDateLabel}
              </label>
              <input
                type="date"
                suppressHydrationWarning
                min="2027-03-26"
                max="2027-04-02"
                value={departureDate}
                onChange={(e) => setDepartureDate(e.target.value)}
                className="w-full rounded-xl border border-stone bg-travertine px-3.5 py-2.5 text-sm text-aegean outline-none focus:border-aegean"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-aegean">
                {t.itinerary.paceLabel}
              </label>
              <select
                value={pace}
                onChange={(e) => setPace(e.target.value as PaceMode)}
                className="w-full rounded-xl border border-stone bg-travertine px-3.5 py-2.5 text-sm text-aegean outline-none focus:border-aegean"
              >
                <option value="relaxed">{t.itinerary.paces.relaxed}</option>
                <option value="balanced">{t.itinerary.paces.balanced}</option>
                <option value="immersive">{t.itinerary.paces.immersive}</option>
              </select>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-stone pt-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
                {t.itinerary.interestsLabel}:
              </span>
              {ACTIVITY_REGIONS.map((region) => {
                const active = interests.includes(region);
                return (
                  <button
                    key={region}
                    type="button"
                    onClick={() => toggleInterest(region)}
                    aria-pressed={active}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                      active
                        ? "border-olive bg-olive text-travertine"
                        : "border-stone bg-travertine text-ink-muted hover:border-olive"
                    }`}
                  >
                    {t.itinerary.interests[region]}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleAutoCurate}
                className="inline-flex items-center gap-1.5 rounded-full bg-champagne px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-aegean-deep transition hover:bg-[#d4b068] cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {t.itinerary.autoCurateButton}
              </button>
              <button
                type="button"
                onClick={() => onUpdateDayPlan({})}
                className="inline-flex items-center gap-1.5 rounded-full border border-stone px-4 py-2.5 text-xs font-medium text-ink-muted transition hover:border-aegean hover:text-aegean cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                {t.itinerary.clearButton}
              </button>
            </div>
          </div>
        </div>

        <p className="mt-5 text-xs font-medium text-olive">
          <CalendarCheck className="mr-1.5 inline h-4 w-4" aria-hidden="true" />
          {totalSelected} {t.itinerary.selectedCountLabel}
        </p>

        {/* Day-by-Day Board */}
        <div className="mt-4 grid gap-5 md:grid-cols-2">
          {days.map((day) => {
            const isEventDay = day === EVENT_DATE_ISO;
            const isIndependenceDay = day === INDEPENDENCE_DAY_ISO;
            const dayItems = dayPlan[day] ?? [];

            return (
              <div
                key={day}
                className={`flex flex-col rounded-3xl border p-6 ${
                  isEventDay
                    ? "border-champagne bg-white shadow-md"
                    : "border-stone bg-white/90 shadow-xs"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone pb-4">
                  <h3 className="font-serif text-2xl font-medium capitalize text-aegean">
                    {formatDayHeader(day)}
                  </h3>

                  {isEventDay && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-aegean px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-champagne">
                      <Lock className="h-3 w-3" aria-hidden="true" />
                      {t.itinerary.lockedDayBadge}
                    </span>
                  )}

                  {isIndependenceDay && (
                    <span className="rounded-full bg-champagne/20 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-aegean">
                      {t.itinerary.independenceDayBadge}
                    </span>
                  )}
                </div>

                <div className="mt-4 flex-1 space-y-3">
                  {dayItems.length === 0 ? (
                    <p className="rounded-2xl border border-dashed border-stone bg-travertine px-4 py-3 text-xs text-ink-muted">
                      {t.itinerary.emptyDayHint}
                    </p>
                  ) : (
                    dayItems.map((actId) => {
                      const copy = t.explore.activities[actId];
                      return (
                        <div
                          key={actId}
                          className="flex items-start justify-between gap-3 rounded-2xl border border-stone bg-travertine px-4 py-3"
                        >
                          <div>
                            <p className="text-sm font-semibold text-aegean">
                              {copy.title}
                            </p>
                            <p className="mt-0.5 text-xs text-ink-muted">
                              {copy.durationLabel} • {copy.distanceLabel}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeActivityFromDay(day, actId)}
                            aria-label={t.itinerary.removeActivityLabel}
                            className="no-print rounded-full p-1.5 text-ink-muted transition hover:bg-linen hover:text-aegean cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      );
                    })
                  )}

                  {/* Permanently Locked March 26 Evening Celebration */}
                  {isEventDay && (
                    <div className="rounded-2xl border border-champagne/50 bg-aegean p-4 text-travertine">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-champagne">
                          {t.itinerary.lockedEventTiming}
                        </span>
                        <Lock className="h-3.5 w-3.5 text-champagne" aria-hidden="true" />
                      </div>
                      <p className="mt-1.5 font-serif text-xl font-medium">
                        {t.itinerary.lockedEventTitle}
                      </p>
                      <p className="mt-0.5 text-xs text-travertine/80">
                        {t.itinerary.lockedEventSubtitle}
                      </p>
                    </div>
                  )}
                </div>

                {/* Add Activity Selector */}
                <div className="no-print mt-4 border-t border-stone pt-3.5">
                  <select
                    aria-label={t.itinerary.addActivityPlaceholder}
                    value=""
                    onChange={(e) => {
                      const val = e.target.value as ActivityId;
                      if (val) addActivityToDay(day, val);
                    }}
                    className="w-full rounded-xl border border-stone bg-linen px-3 py-2 text-xs font-medium text-aegean outline-none focus:border-aegean"
                  >
                    <option value="">{t.itinerary.addActivityPlaceholder}</option>
                    {CURATED_ACTIVITIES.map((act) => (
                      <option key={act.id} value={act.id}>
                        {t.explore.activities[act.id].title} (
                        {t.explore.activities[act.id].durationLabel})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

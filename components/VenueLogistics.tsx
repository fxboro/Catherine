"use client";

import { useState } from "react";
import { Bus, Car, CloudSun, Navigation, Shirt, Sparkles } from "lucide-react";
import { TRANSFER_ZONES } from "@/data/event";
import { useLanguage } from "@/lib/i18n/context";
import type { TransferZoneId } from "@/lib/i18n/types";
import { InteractiveVenueMap } from "./InteractiveVenueMap";

export function VenueLogistics() {
  const { t } = useLanguage();
  const [selectedZone, setSelectedZone] = useState<TransferZoneId>("airport");

  const activeTransfer = t.venue.zones[selectedZone];

  return (
    <section
      id="venue"
      className="below-fold-section border-y border-stone bg-linen/55 py-16 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-olive">
            {t.venue.eyebrow}
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium text-aegean sm:text-5xl">
            {t.venue.heading}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
            {t.venue.subheading}
          </p>
        </div>

        {/* Map + Smart Transfer Calculator */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <InteractiveVenueMap
              selectedZone={selectedZone}
              onSelectZone={setSelectedZone}
            />
          </div>

          <div className="space-y-6 lg:col-span-5">
            {/* Smart Transfer Calculator */}
            <div className="rounded-3xl border border-stone bg-white p-6 shadow-sm sm:p-7">
              <div className="flex items-center gap-2 text-olive">
                <Navigation className="h-4 w-4" aria-hidden="true" />
                <h3 className="font-serif text-2xl font-medium text-aegean">
                  {t.venue.calculatorTitle}
                </h3>
              </div>
              <p className="mt-1.5 text-xs text-ink-muted">
                {t.venue.calculatorSubtitle}
              </p>

              {/* Zone Selector Pills */}
              <div
                role="tablist"
                aria-label={t.venue.calculatorTitle}
                className="mt-5 grid grid-cols-3 gap-2 rounded-2xl bg-linen p-1"
              >
                {TRANSFER_ZONES.map((zoneId) => {
                  const active = selectedZone === zoneId;
                  return (
                    <button
                      key={zoneId}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedZone(zoneId)}
                      className={`rounded-xl px-2.5 py-2 text-xs font-semibold transition cursor-pointer ${
                        active
                          ? "bg-aegean text-travertine shadow-xs"
                          : "text-ink-muted hover:text-aegean"
                      }`}
                    >
                      {t.venue.zones[zoneId].label}
                    </button>
                  );
                })}
              </div>

              {/* Zone Details */}
              <div className="mt-5 space-y-4">
                <div className="flex items-baseline justify-between border-b border-stone pb-3">
                  <div>
                    <p className="text-xs font-medium text-ink-muted">
                      {activeTransfer.originName}
                    </p>
                    <p className="mt-0.5 text-xs text-olive">
                      {activeTransfer.distance}
                    </p>
                  </div>
                  <span className="font-serif text-3xl font-semibold text-aegean">
                    {activeTransfer.driveTime}
                  </span>
                </div>

                <div className="space-y-2.5 text-xs text-aegean/85 sm:text-sm">
                  <p className="flex items-start gap-2.5">
                    <Car className="mt-0.5 h-4 w-4 shrink-0 text-champagne" aria-hidden="true" />
                    <span>{activeTransfer.taxiEstimate}</span>
                  </p>
                  <p className="flex items-start gap-2.5">
                    <Bus className="mt-0.5 h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
                    <span>{activeTransfer.shuttleNote}</span>
                  </p>
                </div>

                <p className="rounded-xl bg-linen px-4 py-3 text-xs leading-relaxed text-ink-muted">
                  {activeTransfer.routeHint}
                </p>
              </div>
            </div>

            {/* 100+ Free On-Site Parking Card */}
            <div className="rounded-3xl border border-olive/30 bg-olive/10 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-serif text-xl font-medium text-aegean">
                  {t.venue.parkingTitle}
                </h3>
                <span className="rounded-full bg-olive px-3 py-1 text-[11px] font-semibold text-travertine">
                  {t.venue.parkingBadge}
                </span>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-aegean/85 sm:text-sm">
                {t.venue.parkingDescription}
              </p>
            </div>
          </div>
        </div>

        {/* March Weather & Dress Code Grid */}
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-stone bg-white p-6 shadow-xs sm:p-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <CloudSun className="h-5 w-5 text-champagne" aria-hidden="true" />
                <h3 className="font-serif text-2xl font-medium text-aegean">
                  {t.venue.weatherTitle}
                </h3>
              </div>
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-olive">
                {t.venue.weatherSeason}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3">
              <div className="rounded-2xl bg-linen px-3 py-3 text-center">
                <span className="block font-serif text-2xl font-semibold tabular-nums text-aegean">
                  17°C
                </span>
                <span className="mt-0.5 block text-[11px] font-medium text-ink-muted">
                  {t.venue.weatherDayTemp.replace(/^\s*17\s*°C\s*/i, "")}
                </span>
              </div>
              <div className="rounded-2xl bg-linen px-3 py-3 text-center">
                <span className="block font-serif text-2xl font-semibold tabular-nums text-aegean">
                  11°C
                </span>
                <span className="mt-0.5 block text-[11px] font-medium text-ink-muted">
                  {t.venue.weatherNightTemp.replace(/^\s*11\s*°C\s*/i, "")}
                </span>
              </div>
              <div className="rounded-2xl bg-linen px-3 py-3 text-center">
                <span className="block font-serif text-2xl font-semibold tabular-nums text-aegean">
                  18:42
                </span>
                <span className="mt-0.5 block text-[11px] font-medium text-ink-muted">
                  {t.venue.weatherSunset.replace(/^\s*18[:h]42\s*/i, "")}
                </span>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-ink-muted sm:text-sm">
              {t.venue.weatherSummary}
            </p>
          </div>

          <div className="rounded-3xl border border-stone bg-aegean p-6 text-travertine shadow-xs sm:p-8">
            <div className="flex items-center gap-2.5">
              <Shirt className="h-5 w-5 text-champagne" aria-hidden="true" />
              <div>
                <h3 className="font-serif text-2xl font-medium">
                  {t.venue.dressCodeTitle}
                </h3>
                <p className="text-xs text-champagne">{t.venue.dressCodeSubtitle}</p>
              </div>
            </div>

            <ul className="mt-5 space-y-2.5 text-xs leading-relaxed text-travertine/90 sm:text-sm">
              {t.venue.dressCodeTips.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <Sparkles
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-champagne"
                    aria-hidden="true"
                  />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

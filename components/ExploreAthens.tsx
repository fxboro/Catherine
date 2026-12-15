"use client";

import { useState } from "react";
import { AlertTriangle, Check, Clock, MapPin, Plus, Sparkles } from "lucide-react";
import { ACTIVITY_REGIONS, CURATED_ACTIVITIES } from "@/data/activities";
import { useLanguage } from "@/lib/i18n/context";
import type { ActivityId, ActivityRegionId } from "@/lib/i18n/types";

interface ExploreAthensProps {
  selectedActivityIds: ActivityId[];
  onToggleActivity: (id: ActivityId) => void;
}

export function ExploreAthens({
  selectedActivityIds,
  onToggleActivity,
}: ExploreAthensProps) {
  const { t } = useLanguage();
  const [regionFilter, setRegionFilter] = useState<ActivityRegionId | "all">("all");

  const visibleActivities =
    regionFilter === "all"
      ? CURATED_ACTIVITIES
      : CURATED_ACTIVITIES.filter((a) => a.region === regionFilter);

  return (
    <section
      id="explore"
      className="below-fold-section mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
    >
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-olive">
            {t.explore.eyebrow}
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium text-aegean sm:text-5xl">
            {t.explore.heading}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
            {t.explore.subheading}
          </p>
        </div>
      </div>

      {/* March 25 Greek Independence Day Advisory */}
      <div className="mt-8 rounded-3xl border border-champagne/45 bg-champagne/10 p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
          <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full bg-aegean px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-champagne">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            {t.explore.advisoryBadge}
          </span>
          <div>
            <h3 className="font-serif text-xl font-medium text-aegean">
              {t.explore.advisoryTitle}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-aegean/85 sm:text-sm">
              {t.explore.advisoryBody}
            </p>
          </div>
        </div>
      </div>

      {/* Region Filter Pills */}
      <div
        role="tablist"
        aria-label={t.explore.heading}
        className="mt-8 flex flex-wrap gap-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={regionFilter === "all"}
          onClick={() => setRegionFilter("all")}
          className={`rounded-full border px-4 py-2 text-xs font-semibold transition cursor-pointer ${
            regionFilter === "all"
              ? "border-aegean bg-aegean text-travertine"
              : "border-stone bg-white text-aegean hover:border-champagne"
          }`}
        >
          {t.explore.allRegions}
        </button>
        {ACTIVITY_REGIONS.map((region) => {
          const active = regionFilter === region;
          return (
            <button
              key={region}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setRegionFilter(region)}
              className={`rounded-full border px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                active
                  ? "border-aegean bg-aegean text-travertine"
                  : "border-stone bg-white text-aegean hover:border-champagne"
              }`}
            >
              {t.explore.regions[region]}
            </button>
          );
        })}
      </div>

      {/* Curated Activity Cards Grid */}
      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visibleActivities.map((activity, idx) => {
          const copy = t.explore.activities[activity.id];
          const isAdded = selectedActivityIds.includes(activity.id);
          const cropClasses = [
            "object-center",
            "object-[center_25%] scale-[1.06]",
            "object-[center_78%] scale-[1.08]",
          ];
          const cropClass = cropClasses[idx % cropClasses.length];

          return (
            <article
              key={activity.id}
              className="group flex flex-col overflow-hidden rounded-3xl border border-stone bg-white shadow-xs transition duration-300 hover:-translate-y-0.5 hover:border-champagne/60 hover:shadow-md"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-linen">
                <img
                  src={activity.image}
                  alt={copy.title}
                  loading="lazy"
                  className={`h-full w-full object-cover transition duration-500 group-hover:scale-110 ${cropClass}`}
                />
                <span className="absolute left-3.5 top-3.5 rounded-full bg-aegean/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-travertine backdrop-blur-sm">
                  {t.explore.regions[activity.region]}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-olive">
                  {copy.subtitle}
                </p>
                <h3 className="mt-1 font-serif text-2xl font-medium text-aegean">
                  {copy.title}
                </h3>
                <p className="mt-2.5 flex-1 text-xs leading-relaxed text-ink-muted sm:text-sm">
                  {copy.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-3 text-[11px] font-medium text-aegean/80">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-champagne" aria-hidden="true" />
                    {copy.durationLabel}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-olive" aria-hidden="true" />
                    {copy.distanceLabel}
                  </span>
                </div>

                <div className="mt-4 rounded-2xl bg-linen px-4 py-3 text-xs text-aegean/85">
                  <span className="inline-flex items-center gap-1 font-semibold text-olive">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    {t.explore.insiderTipLabel}:
                  </span>{" "}
                  {copy.insiderTip}
                </div>

                <button
                  type="button"
                  onClick={() => onToggleActivity(activity.id)}
                  className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition cursor-pointer ${
                    isAdded
                      ? "border-olive bg-olive text-travertine"
                      : "border-aegean bg-transparent text-aegean hover:bg-aegean hover:text-travertine"
                  }`}
                >
                  {isAdded ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.explore.addedToItinerary}
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.explore.addToItinerary}
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

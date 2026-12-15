"use client";

import { useState } from "react";
import { Building2, Car, MapPin, Sparkles, Star } from "lucide-react";
import { SHOWCASE_HOTELS, type ShowcaseHotel } from "@/data/accommodations";
import { useLanguage } from "@/lib/i18n/context";

interface AccommodationsSectionProps {
  onAskConcierge: (prefilledPrompt: string) => void;
}

type ZoneFilter = "all" | "athens_riviera" | "central_athens";

const FOCAL_CLASSES = [
  "object-center",
  "object-[center_30%]",
  "object-[center_70%]",
  "object-[left_center]",
  "object-[right_center]",
];

export function AccommodationsSection({
  onAskConcierge,
}: AccommodationsSectionProps) {
  const { locale, t } = useLanguage();
  const [zoneFilter, setZoneFilter] = useState<ZoneFilter>("all");

  const rivieraHotels = SHOWCASE_HOTELS.filter(
    (h) => h.zone === "athens_riviera"
  );
  const centralHotels = SHOWCASE_HOTELS.filter(
    (h) => h.zone === "central_athens"
  );

  const visibleHotels: ShowcaseHotel[] =
    zoneFilter === "athens_riviera"
      ? rivieraHotels
      : zoneFilter === "central_athens"
      ? centralHotels
      : SHOWCASE_HOTELS;

  const buildHotelPrompt = (hotelName: string, zone: string) => {
    if (locale === "de") {
      return `Bitte scanne RateHawk-Preise für ${hotelName} (${
        zone === "athens_riviera" ? "Athener Riviera" : "Athen Zentrum"
      }) vom 25. bis 28. März 2027 für 2 Erwachsene, 1 Zimmer und vergleiche mit Booking.com.`;
    }
    if (locale === "fr") {
      return `Merci de scanner les tarifs RateHawk pour ${hotelName} (${
        zone === "athens_riviera" ? "Riviera d'Athènes" : "Centre d'Athènes"
      }) du 25 au 28 mars 2027 pour 2 adultes, 1 chambre, avec comparaison Booking.com.`;
    }
    return `Please scan RateHawk agent rates for ${hotelName} (${
      zone === "athens_riviera" ? "Athens Riviera" : "Central Athens"
    }) from March 25 to March 28, 2027 for 2 adults, 1 room, and compare against Booking.com.`;
  };

  // Symmetrical grids: 4 Riviera -> 2x2; 9 All -> 3x3; 5 Central + 1 Tresor Card -> 3x2
  const gridClass =
    zoneFilter === "athens_riviera"
      ? "mt-8 grid gap-6 md:grid-cols-2"
      : "mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3";

  return (
    <section
      id="accommodations"
      className="below-fold-section mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
    >
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-olive">
          {t.accommodations.eyebrow}
        </p>
        <h2 className="mt-2 font-serif text-3xl font-medium text-aegean sm:text-5xl">
          {t.accommodations.heading}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
          {t.accommodations.subheading}
        </p>
      </div>

      {/* Live RateHawk Concierge Banner */}
      <div className="mt-8 flex flex-col justify-between gap-6 rounded-3xl border border-champagne/45 bg-aegean p-6 text-travertine shadow-md lg:flex-row lg:items-center lg:p-8">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 text-champagne">
            <Building2 className="h-4 w-4" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-[0.16em]">
              RateHawk B2B × Booking.com
            </span>
          </div>
          <h3 className="mt-2 font-serif text-2xl font-medium sm:text-3xl">
            {t.accommodations.conciergeBannerTitle}
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-travertine/85 sm:text-sm">
            {t.accommodations.conciergeBannerBody}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onAskConcierge("")}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-champagne px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-aegean-deep transition hover:bg-[#d4b068] cursor-pointer"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          {t.accommodations.conciergeBannerCta}
        </button>
      </div>

      {/* Zone Filter Tabs */}
      <div
        role="tablist"
        aria-label={t.accommodations.heading}
        className="mt-9 flex flex-wrap items-center gap-2.5 border-b border-stone pb-5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={zoneFilter === "all"}
          onClick={() => setZoneFilter("all")}
          className={`rounded-full border px-4 py-2 text-xs font-semibold transition cursor-pointer ${
            zoneFilter === "all"
              ? "border-aegean bg-aegean text-travertine"
              : "border-stone bg-white text-aegean hover:border-champagne"
          }`}
        >
          {t.explore.allRegions} ({SHOWCASE_HOTELS.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={zoneFilter === "athens_riviera"}
          onClick={() => setZoneFilter("athens_riviera")}
          className={`rounded-full border px-4 py-2 text-xs font-semibold transition cursor-pointer ${
            zoneFilter === "athens_riviera"
              ? "border-aegean bg-aegean text-travertine"
              : "border-stone bg-white text-aegean hover:border-champagne"
          }`}
        >
          {t.accommodations.zoneRivieraTitle} ({rivieraHotels.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={zoneFilter === "central_athens"}
          onClick={() => setZoneFilter("central_athens")}
          className={`rounded-full border px-4 py-2 text-xs font-semibold transition cursor-pointer ${
            zoneFilter === "central_athens"
              ? "border-aegean bg-aegean text-travertine"
              : "border-stone bg-white text-aegean hover:border-champagne"
          }`}
        >
          {t.accommodations.zoneCentralTitle} ({centralHotels.length})
        </button>
      </div>

      {zoneFilter !== "all" && (
        <p className="mt-4 text-sm text-ink-muted">
          {zoneFilter === "athens_riviera"
            ? t.accommodations.zoneRivieraDesc
            : t.accommodations.zoneCentralDesc}
        </p>
      )}

      {/* Balanced Hotel Grid */}
      <div className={gridClass}>
        {visibleHotels.map((hotel, idx) => {
          const savingsPct = Math.round(
            ((hotel.indicativeBookingEur - hotel.indicativeRatehawkEur) /
              hotel.indicativeBookingEur) *
              100
          );
          const focal = FOCAL_CLASSES[idx % FOCAL_CLASSES.length];

          return (
            <article
              key={hotel.id}
              className="group flex flex-col overflow-hidden rounded-3xl border border-stone bg-white shadow-xs transition duration-300 hover:-translate-y-0.5 hover:border-champagne/60 hover:shadow-md"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-linen">
                <img
                  src={hotel.image}
                  alt={hotel.name}
                  loading="lazy"
                  className={`h-full w-full object-cover transition duration-500 group-hover:scale-105 ${focal}`}
                />
                <span className="absolute right-3 top-3 rounded-full bg-olive px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-travertine shadow-xs">
                  -{savingsPct}% VIP
                </span>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between text-xs text-ink-muted">
                  <span>{hotel.areaLabel}</span>
                  <span className="inline-flex items-center gap-0.5 text-champagne">
                    {Array.from({ length: hotel.stars }).map((_, sIdx) => (
                      <Star
                        key={sIdx}
                        className="h-3 w-3 fill-current"
                        aria-hidden="true"
                      />
                    ))}
                  </span>
                </div>

                <h4 className="mt-1.5 font-serif text-2xl font-medium leading-snug text-aegean">
                  {hotel.name}
                </h4>

                {hotel.address && (
                  <p className="mt-1 flex items-start gap-1.5 text-[11px] font-medium text-olive">
                    <MapPin
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{hotel.address}</span>
                  </p>
                )}

                <p className="mt-2.5 flex-1 text-xs leading-relaxed text-ink-muted sm:text-sm">
                  {hotel.highlights[locale]}
                </p>

                <div className="mt-4 flex items-center justify-between rounded-2xl bg-linen px-4 py-3 text-xs">
                  <div>
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-olive">
                      {t.accommodations.ratehawkBadge}
                    </span>
                    <span className="font-serif text-xl font-semibold tabular-nums text-aegean">
                      ~€{hotel.indicativeRatehawkEur}/nt
                    </span>
                    <span className="ml-2 tabular-nums text-ink-muted line-through">
                      {t.accommodations.retailPrefix} €{hotel.indicativeBookingEur}
                    </span>
                  </div>
                  <div className="text-right text-[11px] tabular-nums text-ink-muted">
                    <Car className="ml-auto h-3.5 w-3.5 text-olive" aria-hidden="true" />
                    {hotel.driveMinutesToOrion} min {t.accommodations.driveTimePrefix}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onAskConcierge(buildHotelPrompt(hotel.name, hotel.zone))
                  }
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-aegean px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-travertine transition hover:bg-aegean-deep cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5 text-champagne" aria-hidden="true" />
                  {t.accommodations.conciergeButton}
                </button>
              </div>
            </article>
          );
        })}

        {/* Balances the 5-card Central Athens grid cleanly to 6 slots (3x2) */}
        {zoneFilter === "central_athens" && (
          <article className="flex flex-col justify-between rounded-3xl border border-dashed border-champagne/70 bg-linen p-7 text-aegean">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-aegean px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-champagne">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                RateHawk B2B
              </span>
              <h4 className="mt-4 font-serif text-2xl font-medium text-aegean">
                {t.accommodations.conciergeBannerTitle}
              </h4>
              <p className="mt-2 text-xs leading-relaxed text-ink-muted sm:text-sm">
                {t.accommodations.conciergeBannerBody}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onAskConcierge("")}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-champagne px-5 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-aegean-deep transition hover:bg-[#d4b068] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {t.accommodations.conciergeBannerCta}
            </button>
          </article>
        )}
      </div>
    </section>
  );
}

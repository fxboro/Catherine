"use client";

import { useState } from "react";
import { Compass, ExternalLink, MapPin } from "lucide-react";
import {
  ATTICA_MAP_NODES,
  ORION_APPLE_MAPS_URL,
  ORION_GOOGLE_MAPS_URL,
} from "@/data/event";
import { useLanguage } from "@/lib/i18n/context";
import type { TransferZoneId } from "@/lib/i18n/types";

interface InteractiveVenueMapProps {
  selectedZone: TransferZoneId;
  onSelectZone: (zone: TransferZoneId) => void;
}

export function InteractiveVenueMap({
  selectedZone,
  onSelectZone,
}: InteractiveVenueMapProps) {
  const { t } = useLanguage();
  const [mapMode, setMapMode] = useState<"editorial" | "live">("editorial");

  const { syntagma, riviera, airport, orion, sounion } = ATTICA_MAP_NODES;

  const activeOrigin =
    selectedZone === "airport"
      ? airport
      : selectedZone === "riviera_coast"
      ? riviera
      : syntagma;

  return (
    <div className="overflow-hidden rounded-3xl border border-stone bg-white shadow-sm">
      {/* Map Mode Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone bg-linen/70 px-5 py-3.5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-aegean">
          <Compass className="h-4 w-4 text-olive" aria-hidden="true" />
          <span>{t.venue.coordinatesLabel}</span>
        </div>

        <div className="inline-flex rounded-full border border-stone bg-white p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setMapMode("editorial")}
            aria-pressed={mapMode === "editorial"}
            className={`rounded-full px-3 py-1 font-medium transition cursor-pointer ${
              mapMode === "editorial"
                ? "bg-aegean text-travertine"
                : "text-ink-muted hover:text-aegean"
            }`}
          >
            {t.venue.mapViewSchematic}
          </button>
          <button
            type="button"
            onClick={() => setMapMode("live")}
            aria-pressed={mapMode === "live"}
            className={`rounded-full px-3 py-1 font-medium transition cursor-pointer ${
              mapMode === "live"
                ? "bg-aegean text-travertine"
                : "text-ink-muted hover:text-aegean"
            }`}
          >
            {t.venue.mapViewLive}
          </button>
        </div>
      </div>

      {/* Map Canvas */}
      {mapMode === "editorial" ? (
        <div className="relative bg-[#EBF0F3]">
          <svg
            viewBox="0 0 800 480"
            role="img"
            aria-label={t.venue.estateName}
            className="h-auto w-full select-none"
          >
            <defs>
              <linearGradient id="aegeanSea" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#DCE6EE" />
                <stop offset="100%" stopColor="#C4D4E0" />
              </linearGradient>
              <linearGradient id="atticaLand" x1="0" y1="0" x2="0.8" y2="1">
                <stop offset="0%" stopColor="#FAF8F5" />
                <stop offset="100%" stopColor="#EDE6D8" />
              </linearGradient>
            </defs>

            {/* Sea backdrop */}
            <rect width="800" height="480" fill="url(#aegeanSea)" />

            {/* Subtle sea grid lines */}
            <g stroke="#B8C8D6" strokeWidth="0.6" strokeDasharray="4 6" opacity="0.7">
              <line x1="0" y1="120" x2="800" y2="120" />
              <line x1="0" y1="240" x2="800" y2="240" />
              <line x1="0" y1="360" x2="800" y2="360" />
              <line x1="200" y1="0" x2="200" y2="480" />
              <line x1="400" y1="0" x2="400" y2="480" />
              <line x1="600" y1="0" x2="600" y2="480" />
            </g>

            {/* Attica Peninsula Landmass */}
            <path
              d="M 80 0 L 580 0 C 570 70 595 140 620 210 C 640 270 615 350 565 415 C 548 438 538 456 528 462 C 514 452 485 430 462 402 C 425 358 360 330 300 295 C 245 265 210 215 175 182 C 140 150 98 138 60 120 L 60 0 Z"
              fill="url(#atticaLand)"
              stroke="#C5A059"
              strokeWidth="1.5"
              strokeOpacity="0.55"
            />

            {/* Topographic olive ridge accents */}
            <path
              d="M 290 125 Q 360 155 410 220 T 485 320"
              fill="none"
              stroke="#4A5D4E"
              strokeWidth="1.2"
              strokeOpacity="0.22"
              strokeDasharray="6 4"
            />

            {/* Connecting route lines */}
            <g stroke="#14283C" strokeOpacity="0.2" strokeWidth="2" strokeDasharray="5 5">
              <line x1={syntagma.x} y1={syntagma.y} x2={orion.x} y2={orion.y} />
              <line x1={riviera.x} y1={riviera.y} x2={orion.x} y2={orion.y} />
              <line x1={airport.x} y1={airport.y} x2={orion.x} y2={orion.y} />
              <line x1={orion.x} y1={orion.y} x2={sounion.x} y2={sounion.y} />
            </g>

            {/* Highlighted active transfer route */}
            <path
              d={`M ${activeOrigin.x} ${activeOrigin.y} Q ${
                (activeOrigin.x + orion.x) / 2 + 18
              } ${(activeOrigin.y + orion.y) / 2 - 22} ${orion.x} ${orion.y}`}
              fill="none"
              stroke="#C5A059"
              strokeWidth="3.5"
              strokeLinecap="round"
            />

            {/* Sea Labels */}
            <text
              x="125"
              y="340"
              fill="#46637B"
              fontSize="13"
              fontStyle="italic"
              letterSpacing="4"
              opacity="0.7"
            >
              SARONIC GULF
            </text>
            <text
              x="640"
              y="290"
              fill="#46637B"
              fontSize="13"
              fontStyle="italic"
              letterSpacing="4"
              opacity="0.7"
            >
              AEGEAN SEA
            </text>

            {/* Interactive Zone Pins */}
            {[
              {
                node: syntagma,
                zoneId: "central_athens" as TransferZoneId,
                label: t.venue.mapPinSyntagma,
                badge: "45 min",
                labelDx: -10,
                labelDy: -18,
              },
              {
                node: riviera,
                zoneId: "riviera_coast" as TransferZoneId,
                label: t.venue.mapPinRiviera,
                badge: "30 min",
                labelDx: -10,
                labelDy: 26,
              },
              {
                node: airport,
                zoneId: "airport" as TransferZoneId,
                label: t.venue.mapPinAirport,
                badge: "25 min",
                labelDx: 16,
                labelDy: -14,
              },
            ].map(({ node, zoneId, label, badge, labelDx, labelDy }) => {
              const isSelected = selectedZone === zoneId;
              return (
                <g
                  key={zoneId}
                  onClick={() => onSelectZone(zoneId)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isSelected ? 11 : 7}
                    fill={isSelected ? "#C5A059" : "#14283C"}
                    stroke="#FAF8F5"
                    strokeWidth="2.5"
                  />
                  <g transform={`translate(${node.x + labelDx}, ${node.y + labelDy})`}>
                    <rect
                      x="-64"
                      y="-14"
                      width="128"
                      height="24"
                      rx="12"
                      fill={isSelected ? "#14283C" : "#FAF8F5"}
                      stroke={isSelected ? "#C5A059" : "#D6CEC0"}
                      strokeWidth="1"
                    />
                    <text
                      x="0"
                      y="2"
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight="600"
                      fill={isSelected ? "#FAF8F5" : "#14283C"}
                    >
                      {label} • {badge}
                    </text>
                  </g>
                </g>
              );
            })}

            {/* Cape Sounion Reference */}
            <g>
              <circle cx={sounion.x} cy={sounion.y} r="5.5" fill="#4A5D4E" stroke="#FAF8F5" strokeWidth="2" />
              <text
                x={sounion.x + 14}
                y={sounion.y + 4}
                fontSize="11"
                fontWeight="600"
                fill="#4A5D4E"
              >
                {t.venue.mapPinSounion} (25 min)
              </text>
            </g>

            {/* Orion Estate Primary Pin */}
            <g>
              <circle cx={orion.x} cy={orion.y} r="22" fill="#C5A059" opacity="0.22" />
              <circle cx={orion.x} cy={orion.y} r="10" fill="#14283C" stroke="#C5A059" strokeWidth="3" />
              <g transform={`translate(${orion.x}, ${orion.y - 28})`}>
                <rect
                  x="-78"
                  y="-16"
                  width="156"
                  height="26"
                  rx="13"
                  fill="#14283C"
                  stroke="#C5A059"
                  strokeWidth="1.5"
                />
                <text
                  x="0"
                  y="1"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#C5A059"
                >
                  ★ {t.venue.mapPinOrion}
                </text>
              </g>
            </g>
          </svg>
        </div>
      ) : (
        <div className="aspect-[16/10] w-full bg-linen">
          <iframe
            title="Orion Estate Keratea Map"
            src="https://www.openstreetmap.org/export/embed.html?bbox=23.70%2C37.62%2C24.12%2C38.01&layer=mapnik&marker=37.8048%2C23.9985"
            className="h-full w-full border-0"
            loading="lazy"
          />
        </div>
      )}

      {/* Bottom Address & External Map Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-stone px-5 py-4">
        <div className="flex items-start gap-2.5">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-aegean">{t.venue.estateName}</p>
            <p className="text-xs text-ink-muted">{t.venue.estateAddress}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={ORION_GOOGLE_MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-stone bg-linen px-3.5 py-1.5 text-xs font-medium text-aegean transition hover:border-aegean"
          >
            {t.venue.openGoogleMaps}
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
          <a
            href={ORION_APPLE_MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-stone bg-linen px-3.5 py-1.5 text-xs font-medium text-aegean transition hover:border-aegean"
          >
            {t.venue.openAppleMaps}
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}

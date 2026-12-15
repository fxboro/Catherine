"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Clock, Music, Sparkles, Utensils, Wine } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";

const STAGE_ICONS = [Wine, Sparkles, Utensils, Music];

export function EventTimeline() {
  const { t } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section className="below-fold-section mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-olive">
          {t.timeline.eyebrow}
        </p>
        <h2 className="mt-2 font-serif text-3xl font-medium text-aegean sm:text-5xl">
          {t.timeline.heading}
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-ink-muted sm:text-base">
          {t.timeline.subheading}
        </p>
      </div>

      {/* Crucial Secret Arrival Callout */}
      <div className="mx-auto mt-8 max-w-3xl rounded-2xl border border-champagne/40 bg-champagne/10 px-5 py-3.5 text-center text-xs font-medium text-aegean sm:text-sm">
        {t.timeline.arrivalEmphasis}
      </div>

      {/* Interactive Stage Selector Grid */}
      <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {t.timeline.stages.map((stage, idx) => {
          const Icon = STAGE_ICONS[idx % STAGE_ICONS.length];
          const isActive = activeIndex === idx;
          return (
            <button
              key={`${idx}-${stage.title}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-pressed={isActive}
              className={`group relative rounded-2xl border p-6 text-left transition cursor-pointer ${
                isActive
                  ? "border-aegean bg-aegean text-travertine shadow-lg"
                  : "border-stone bg-white text-aegean hover:border-champagne"
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tabular-nums ${
                    isActive
                      ? "bg-champagne text-aegean-deep"
                      : "bg-linen text-aegean"
                  }`}
                >
                  {stage.time ? (
                    <>
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {stage.time}
                    </>
                  ) : (
                    <span role="img" aria-label="Surprise" className="text-base leading-none">
                      😮
                    </span>
                  )}
                </span>
                <Icon
                  className={`h-5 w-5 transition ${
                    isActive
                      ? "text-champagne"
                      : "text-olive group-hover:text-aegean"
                  }`}
                  aria-hidden="true"
                />
              </div>

              <h3 className="mt-5 font-serif text-2xl font-medium leading-snug">
                {stage.title}
              </h3>
              <p
                className={`mt-1 text-xs font-medium uppercase tracking-[0.14em] ${
                  isActive ? "text-champagne/90" : "text-ink-muted"
                }`}
              >
                {stage.subtitle}
              </p>
            </button>
          );
        })}
      </div>

      {/* Active Stage Detail Card */}
      <motion.div
        key={activeIndex}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="mt-6 rounded-3xl border border-stone bg-linen p-7 sm:p-9"
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-olive">
              {t.timeline.stages[activeIndex].time ? (
                <>{t.timeline.stages[activeIndex].time} EET</>
              ) : (
                <span role="img" aria-label="Surprise" className="text-sm leading-none">
                  😮
                </span>
              )}{" "}
              • {t.timeline.stages[activeIndex].subtitle}
            </span>
            <h3 className="mt-1 font-serif text-2xl font-medium text-aegean sm:text-3xl">
              {t.timeline.stages[activeIndex].title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-aegean/85 sm:text-base">
              {t.timeline.stages[activeIndex].description}
            </p>
          </div>

          <div className="shrink-0 rounded-2xl border border-stone bg-white p-5 lg:max-w-xs">
            <p className="text-xs leading-relaxed text-ink-muted">
              {t.timeline.stages[activeIndex].etiquetteNote}
            </p>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

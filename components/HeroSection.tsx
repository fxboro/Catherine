"use client";

import { motion } from "framer-motion";
import { ArrowDown, CalendarHeart, MapPin, MessageSquareHeart, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";
import { CountdownTimer } from "./CountdownTimer";

interface HeroSectionProps {
  onOpenRsvp: () => void;
  onOpenConcierge: () => void;
}

export function HeroSection({ onOpenRsvp, onOpenConcierge }: HeroSectionProps) {
  const { t } = useLanguage();

  return (
    <section id="top" className="relative">
      {/* Full-bleed Mediterranean Estate Hero */}
      <div className="relative flex min-h-[84vh] items-center overflow-hidden bg-aegean">
        <img
          src="/images/hero-orion-estate.jpg"
          alt="Orion Estate stone villa and candlelit pergola in Attica at golden hour"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-75"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-aegean/70 via-aegean/50 to-aegean/90"
        />

        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 py-16 text-center sm:px-6 lg:px-8 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-champagne/45 bg-aegean-deep/65 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-champagne backdrop-blur-sm">
              {t.hero.eyebrow}
            </span>

            <h1 className="mt-6 font-serif text-5xl font-medium tracking-tight text-travertine sm:text-7xl lg:text-[5.25rem] lg:leading-[1.02]">
              {t.hero.titleLine1}{" "}
              <span className="italic text-champagne">{t.hero.titleLine2}</span>
            </h1>

            <p className="mt-4 font-serif text-2xl font-normal italic text-travertine/90 sm:text-3xl">
              {t.hero.celebrantTag}
            </p>

            <div className="mt-5 flex flex-col items-center justify-center gap-1.5 text-sm text-travertine/85 sm:text-base">
              <p className="flex items-center gap-2 font-medium">
                <MapPin className="h-4 w-4 shrink-0 text-champagne" aria-hidden="true" />
                {t.hero.datePlace}
              </p>
              <p className="text-xs tracking-wide text-champagne/95 sm:text-sm">
                {t.hero.secretTimingNote}
              </p>
            </div>

            <CountdownTimer />

            <div className="mt-10 flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={onOpenRsvp}
                className="inline-flex items-center gap-2 rounded-full bg-champagne px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-aegean-deep shadow-lg transition hover:bg-[#d4b068] cursor-pointer"
              >
                <CalendarHeart className="h-4 w-4" aria-hidden="true" />
                {t.hero.ctaRsvp}
              </button>

              <a
                href="#venue"
                className="inline-flex items-center gap-2 rounded-full border border-travertine/35 bg-travertine/10 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-travertine backdrop-blur-sm transition hover:border-travertine hover:bg-travertine/20"
              >
                {t.hero.ctaLogistics}
              </a>

              <button
                type="button"
                onClick={onOpenConcierge}
                className="inline-flex items-center gap-2 rounded-full border border-champagne/40 bg-aegean-deep/70 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-champagne backdrop-blur-sm transition hover:bg-aegean-deep cursor-pointer"
              >
                <MessageSquareHeart className="h-4 w-4" aria-hidden="true" />
                {t.hero.ctaConcierge}
              </button>
            </div>

            <a
              href="#event"
              className="mt-12 inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-travertine/70 transition hover:text-travertine"
            >
              <span>{t.hero.scrollPrompt}</span>
              <ArrowDown className="h-3.5 w-3.5 animate-bounce" aria-hidden="true" />
            </a>
          </motion.div>
        </div>
      </div>

      {/* Host Welcome Letter */}
      <div
        id="event"
        className="relative z-10 mx-auto -mt-12 max-w-4xl px-4 pb-16 sm:px-6 lg:px-8"
      >
        <motion.article
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="rounded-3xl border border-stone bg-linen/95 p-7 shadow-xl backdrop-blur-md sm:p-12"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone pb-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-olive">
              {t.welcomeLetter.eyebrow}
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-stone bg-travertine px-3 py-1 text-[11px] font-medium text-aegean/80">
              <ShieldCheck className="h-3.5 w-3.5 text-olive" aria-hidden="true" />
              {t.welcomeLetter.confidentialSeal}
            </span>
          </div>

          <h2 className="mt-6 font-serif text-3xl font-medium leading-snug text-aegean sm:text-4xl">
            {t.welcomeLetter.heading}
          </h2>

          <p className="mt-6 font-serif text-xl italic text-aegean/90">
            {t.welcomeLetter.salutation}
          </p>

          <div className="mt-4 space-y-4 text-sm leading-relaxed text-aegean/85 sm:text-base">
            {t.welcomeLetter.paragraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-8 border-t border-stone pt-6">
            <p className="font-serif text-xl italic text-aegean">
              {t.welcomeLetter.signature}
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-champagne">
              {t.welcomeLetter.signatureRole}
            </p>
          </div>
        </motion.article>
      </div>
    </section>
  );
}

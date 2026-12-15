"use client";

import { useEffect } from "react";
import { Compass, Eye, Sun, Train } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";
import type { Locale } from "@/lib/i18n/types";

interface SafeModeViewProps {
  onExitSafeMode: () => void;
}

const LOCALES: Locale[] = ["en", "de", "fr"];

export function SafeModeView({ onExitSafeMode }: SafeModeViewProps) {
  const { t, locale, setLocale } = useLanguage();

  useEffect(() => {
    const previous = document.title;
    document.title = t.meta.safeModeTitle;
    return () => {
      document.title = previous;
    };
  }, [t.meta.safeModeTitle]);

  return (
    <div className="min-h-screen bg-travertine text-aegean">
      {/* Neutral Editorial Header */}
      <header className="sticky top-0 z-40 border-b border-stone bg-travertine/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <Compass className="h-5 w-5 shrink-0 text-olive" aria-hidden="true" />
            <div>
              <p className="font-serif text-lg font-semibold tracking-tight text-aegean sm:text-xl">
                Athens &amp; Attica Dispatch
              </p>
              <p className="text-[10px] uppercase tracking-[0.16em] text-ink-muted sm:text-[11px] sm:tracking-[0.18em]">
                Spring Travel Reference
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex rounded-full border border-stone bg-linen p-0.5 text-xs"
            >
              {LOCALES.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLocale(code)}
                  className={`rounded-full px-2.5 py-1 font-medium uppercase transition cursor-pointer ${
                    locale === code
                      ? "bg-aegean text-travertine"
                      : "text-ink-muted hover:text-aegean"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onExitSafeMode}
              className="inline-flex items-center gap-1.5 rounded-full border border-stone bg-white px-3.5 py-1.5 text-xs font-medium text-aegean shadow-xs transition hover:border-aegean cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5 text-olive" aria-hidden="true" />
              {t.safeMode.exitButton}
            </button>
          </div>
        </div>
      </header>

      {/* Neutral Travel Guide Content */}
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-olive">
              {t.safeMode.eyebrow}
            </p>
            <h1 className="mt-3 font-serif text-4xl font-medium leading-tight text-aegean sm:text-5xl">
              {t.safeMode.title}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-ink-muted">
              {t.safeMode.subtitle}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-aegean/80">
              {t.safeMode.intro}
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-stone bg-linen shadow-sm">
              <img
                src="/images/acropolis-spring.jpg"
                alt="Acropolis of Athens in spring"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
        </div>

        <section className="mt-14">
          <h2 className="font-serif text-2xl font-medium text-aegean">
            {t.safeMode.highlightsTitle}
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {t.safeMode.highlights.map((item, index) => {
              const images = [
                "/images/sounion-riviera.jpg",
                "/images/acropolis-spring.jpg",
                "/images/saronic-hydra.jpg",
                "/images/attica-wine-gastronomy.jpg",
              ];
              return (
                <article
                  key={item.title}
                  className="overflow-hidden rounded-2xl border border-stone bg-white shadow-xs"
                >
                  <img
                    src={images[index % images.length]}
                    alt={item.title}
                    className="aspect-[16/9] w-full object-cover"
                  />
                  <div className="p-6">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-olive">
                      {item.region}
                    </span>
                    <h3 className="mt-1 font-serif text-2xl font-medium text-aegean">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                      {item.detail}
                    </p>
                    <p className="mt-4 rounded-xl bg-linen px-4 py-2.5 text-xs text-aegean">
                      {item.tip}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-stone bg-linen p-6">
            <div className="flex items-center gap-2 text-olive">
              <Sun className="h-5 w-5" aria-hidden="true" />
              <h2 className="font-serif text-2xl font-medium text-aegean">
                {t.safeMode.weatherTitle}
              </h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              {t.safeMode.weatherSummary}
            </p>
          </div>
          <div className="rounded-2xl border border-stone bg-linen p-6">
            <div className="flex items-center gap-2 text-olive">
              <Train className="h-5 w-5" aria-hidden="true" />
              <h2 className="font-serif text-2xl font-medium text-aegean">
                {t.safeMode.transportTitle}
              </h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              {t.safeMode.transportSummary}
            </p>
          </div>
        </section>

        <footer className="mt-14 border-t border-stone pt-6 text-center text-xs text-ink-muted">
          {t.safeMode.footerNote}
        </footer>
      </main>
    </div>
  );
}

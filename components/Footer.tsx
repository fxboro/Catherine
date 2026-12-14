"use client";

import { ShieldAlert, Sparkles } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer
      data-no-print="true"
      className="no-print border-t border-stone bg-aegean text-travertine"
    >
      <div className="mx-auto max-w-6xl px-4 py-14 text-center sm:px-6 lg:px-8">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-champagne/45 bg-aegean-deep text-champagne">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
        </div>

        <h2 className="mt-4 font-serif text-3xl font-medium text-travertine">
          {t.footer.title}
        </h2>
        <p className="mt-2 text-sm text-champagne">{t.footer.subtitle}</p>
        <p className="mt-1 text-xs text-travertine/75">{t.footer.venueLine}</p>
        <p className="mt-4 font-serif text-lg italic text-travertine/90">
          {t.footer.hostsLine}
        </p>

        <div className="mx-auto mt-6 inline-flex items-center gap-2 rounded-full border border-champagne/35 bg-aegean-deep/80 px-4 py-1.5 text-xs text-travertine/85">
          <ShieldAlert className="h-3.5 w-3.5 text-champagne" aria-hidden="true" />
          <span>{t.footer.discretionReminder}</span>
        </div>

        <p className="mt-8 text-[11px] uppercase tracking-[0.18em] text-travertine/55">
          {t.footer.copyright}
        </p>
      </div>
    </footer>
  );
}

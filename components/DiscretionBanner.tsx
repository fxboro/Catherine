"use client";

import { EyeOff, ShieldAlert, X } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";

interface DiscretionBannerProps {
  dismissed: boolean;
  onDismiss: () => void;
  onEnableSafeMode: () => void;
}

export function DiscretionBanner({
  dismissed,
  onDismiss,
  onEnableSafeMode,
}: DiscretionBannerProps) {
  const { t } = useLanguage();

  if (dismissed) return null;

  return (
    <div
      data-no-print="true"
      role="region"
      aria-label={t.discretion.badge}
      className="no-print relative z-50 border-b border-champagne/30 bg-aegean text-travertine"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-3 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-1.5 sm:min-w-0 sm:flex-1 sm:flex-nowrap sm:justify-start sm:gap-2.5">
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-champagne/50 bg-champagne/15 px-2 py-0.5 text-[9.5px] font-semibold tracking-[0.11em] text-champagne uppercase sm:px-2.5 sm:text-[10px] sm:tracking-[0.14em]">
            <ShieldAlert className="h-3 w-3" aria-hidden="true" />
            {t.discretion.badge}
          </span>
          <p className="hidden text-travertine/90 sm:block">
            {t.discretion.message}
          </p>
          <div className="flex shrink-0 items-center gap-1 sm:hidden">
            <button
              type="button"
              onClick={onEnableSafeMode}
              className="inline-flex items-center gap-1 rounded-full border border-travertine/25 bg-travertine/10 px-2.5 py-1 text-[10.5px] font-medium text-travertine transition hover:border-champagne hover:bg-champagne/20 cursor-pointer"
            >
              <EyeOff className="h-3 w-3 text-champagne" aria-hidden="true" />
              {t.discretion.safeModeButton}
            </button>
            <button
              type="button"
              onClick={onDismiss}
              aria-label={t.discretion.dismissLabel}
              className="rounded-full p-1 text-travertine/70 transition hover:bg-travertine/10 hover:text-travertine cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <p className="text-[11px] leading-relaxed text-travertine/90 sm:hidden">
          {t.discretion.message}
        </p>

        <div className="hidden shrink-0 items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={onEnableSafeMode}
            className="inline-flex items-center gap-1.5 rounded-full border border-travertine/25 bg-travertine/10 px-3 py-1 text-[11px] font-medium text-travertine transition hover:border-champagne hover:bg-champagne/20 cursor-pointer"
          >
            <EyeOff className="h-3.5 w-3.5 text-champagne" aria-hidden="true" />
            {t.discretion.safeModeButton}
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label={t.discretion.dismissLabel}
            className="rounded-full p-1 text-travertine/70 transition hover:bg-travertine/10 hover:text-travertine cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

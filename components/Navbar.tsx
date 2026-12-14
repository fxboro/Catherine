"use client";

import { useState } from "react";
import { EyeOff, Menu, Sparkles, X } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";
import type { Locale } from "@/lib/i18n/types";

interface NavbarProps {
  onOpenRsvp: () => void;
  onEnableSafeMode: () => void;
}

const LOCALES: Locale[] = ["en", "de", "fr"];

export function Navbar({ onOpenRsvp, onEnableSafeMode }: NavbarProps) {
  const { locale, setLocale, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "#event", label: t.nav.event },
    { href: "#venue", label: t.nav.venue },
    { href: "#explore", label: t.nav.explore },
    { href: "#itinerary", label: t.nav.itinerary },
    { href: "#accommodations", label: t.nav.accommodations },
  ];

  return (
    <header
      data-no-print="true"
      className="no-print sticky top-0 z-40 border-b border-stone/80 bg-travertine/85 backdrop-blur-lg"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <a href="#top" className="group flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-champagne/40 bg-aegean text-champagne transition group-hover:scale-105">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <span className="block font-serif text-lg font-semibold leading-none tracking-tight text-aegean">
              {t.nav.brandTitle}
            </span>
            <span className="mt-0.5 block text-[10px] font-medium uppercase tracking-[0.18em] text-ink-muted">
              {t.nav.brandSubtitle}
            </span>
          </div>
        </a>

        {/* Desktop Links */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-6 lg:flex"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-aegean/80 transition hover:text-aegean"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Actions + Language Switcher */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div
            role="group"
            aria-label="Language"
            className="inline-flex rounded-full border border-stone bg-linen p-0.5 text-xs"
          >
            {LOCALES.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLocale(code)}
                aria-pressed={locale === code}
                className={`rounded-full px-2.5 py-1 font-semibold uppercase transition cursor-pointer ${
                  locale === code
                    ? "bg-aegean text-travertine shadow-xs"
                    : "text-ink-muted hover:text-aegean"
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onEnableSafeMode}
            title={t.nav.safeModeToggle}
            className="hidden items-center gap-1.5 rounded-full border border-stone bg-white px-3 py-1.5 text-xs font-medium text-aegean transition hover:border-aegean sm:inline-flex cursor-pointer"
          >
            <EyeOff className="h-3.5 w-3.5 text-olive" aria-hidden="true" />
            <span className="hidden xl:inline">{t.nav.safeModeToggle}</span>
          </button>

          <button
            type="button"
            onClick={onOpenRsvp}
            className="rounded-full bg-aegean px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-travertine transition hover:bg-aegean-deep cursor-pointer"
          >
            {t.nav.rsvp}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? t.nav.menuClose : t.nav.menuOpen}
            aria-expanded={mobileOpen}
            className="inline-flex rounded-full border border-stone p-2 text-aegean lg:hidden cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-stone bg-travertine px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-2 py-1.5 text-sm font-medium text-aegean hover:bg-linen"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onEnableSafeMode();
              }}
              className="mt-1 inline-flex items-center justify-center gap-2 rounded-full border border-stone bg-linen px-4 py-2 text-xs font-medium text-aegean cursor-pointer"
            >
              <EyeOff className="h-3.5 w-3.5 text-olive" aria-hidden="true" />
              {t.nav.safeModeToggle}
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}

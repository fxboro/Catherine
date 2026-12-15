"use client";

import { useEffect, useState } from "react";
import { EyeOff, Menu, X } from "lucide-react";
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
  const [activeSection, setActiveSection] = useState<string>("#event");
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ids = ["event", "venue", "explore", "itinerary", "accommodations"];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(`#${visible[0].target.id}`);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.05, 0.25, 0.5] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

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
      className={`no-print sticky top-0 z-40 border-b border-stone/80 bg-travertine/90 backdrop-blur-lg transition-shadow duration-300 ${
        isScrolled ? "shadow-sm" : ""
      }`}
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-aegean focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-travertine"
      >
        Skip to main content
      </a>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-1.5 px-2.5 py-3 min-[375px]:gap-2 min-[375px]:px-3 sm:gap-4 sm:px-6 sm:py-3.5 lg:px-8">
        {/* Brand Wordmark */}
        <a
          href="#top"
          className="group flex shrink-0 flex-col items-start leading-none"
        >
          <span className="relative inline-block pb-0.5 sm:pb-1">
            <span className="font-script block text-[1.35rem] leading-none tracking-[0.01em] text-aegean transition group-hover:text-aegean-deep min-[375px]:text-[1.6rem] sm:text-[2.15rem] sm:tracking-[0.02em]">
              {t.nav.brandTitle}
            </span>
            <svg
              aria-hidden="true"
              viewBox="0 0 140 10"
              className="mt-0.5 h-1.5 w-full text-champagne transition group-hover:opacity-90 sm:h-2"
              fill="none"
            >
              <path
                d="M2 6.5C38 2 92 1.5 138 5.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="mt-0.5 block text-[8px] font-medium uppercase tracking-[0.1em] text-ink-muted min-[375px]:text-[8.5px] min-[375px]:tracking-[0.14em] sm:text-[9.5px] sm:tracking-[0.22em]">
            {t.nav.brandSubtitle}
          </span>
        </a>

        {/* Desktop Links */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-6 lg:flex"
        >
          {navLinks.map((link) => {
            const isActive = activeSection === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                aria-current={isActive ? "true" : undefined}
                className={`relative py-1 text-sm font-medium transition ${
                  isActive
                    ? "text-aegean"
                    : "text-aegean/70 hover:text-aegean"
                }`}
              >
                {link.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-champagne"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Actions + Language Switcher */}
        <div className="flex shrink-0 items-center gap-1 min-[375px]:gap-1.5 sm:gap-3">
          <div
            role="group"
            aria-label="Language"
            className="inline-flex rounded-full border border-stone bg-linen p-0.5 text-[10px] min-[375px]:text-[11px] sm:text-xs"
          >
            {LOCALES.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLocale(code)}
                aria-pressed={locale === code}
                className={`rounded-full px-1.5 py-1 font-semibold uppercase transition cursor-pointer min-[375px]:px-2 sm:px-2.5 ${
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
            className="rounded-full bg-aegean px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-travertine transition hover:bg-aegean-deep min-[375px]:px-3 min-[375px]:text-[11px] sm:px-4 sm:py-2 sm:text-xs sm:tracking-[0.12em] cursor-pointer"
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
      {/* Scroll-Driven Reading Progress Bar */}
      <div
        aria-hidden="true"
        className="scroll-progress-bar h-[2px] w-full bg-gradient-to-r from-olive via-champagne to-aegean"
      />
    </header>
  );
}

"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Dictionary, Locale } from "./types";
import { en } from "./en";
import { de } from "./de";
import { fr } from "./fr";

const DICTIONARIES: Record<Locale, Dictionary> = { en, de, fr };
const STORAGE_KEY = "orion-athens-locale";

function isLocale(value: string | null | undefined): value is Locale {
  return value === "en" || value === "de" || value === "fr";
}

function detectBrowserLocale(): Locale {
  if (typeof window === "undefined") return "en";
  const candidates =
    window.navigator.languages && window.navigator.languages.length > 0
      ? window.navigator.languages
      : [window.navigator.language];

  for (const raw of candidates) {
    if (!raw) continue;
    const base = raw.toLowerCase().split("-")[0];
    if (isLocale(base)) {
      return base;
    }
  }
  return "en";
}

interface LanguageContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: Dictionary;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    try {
      const param = new URLSearchParams(window.location.search)
        .get("lang")
        ?.toLowerCase();
      if (isLocale(param)) {
        setLocaleState(param);
        document.documentElement.lang = param;
        window.localStorage.setItem(STORAGE_KEY, param);
        return;
      }

      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (isLocale(saved)) {
        setLocaleState(saved);
        document.documentElement.lang = saved;
        return;
      }

      const detected = detectBrowserLocale();
      setLocaleState(detected);
      document.documentElement.lang = detected;
    } catch {
      // Ignore storage access errors in restricted contexts
    }
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    document.documentElement.lang = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      setLocale,
      t: DICTIONARIES[locale],
    }),
    [locale, setLocale]
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}

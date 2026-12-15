"use client";

import { useEffect, useState } from "react";
import { EVENT_REVEAL_ISO } from "@/data/event";
import { useLanguage } from "@/lib/i18n/context";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeTimeLeft(): TimeLeft {
  const targetMs = new Date(EVENT_REVEAL_ISO).getTime();
  const diff = Math.max(0, targetMs - Date.now());
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1_000);
  return { days, hours, minutes, seconds };
}

export function CountdownTimer() {
  const { t } = useLanguage();
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    setTimeLeft(computeTimeLeft());
    const timer = window.setInterval(() => {
      setTimeLeft(computeTimeLeft());
    }, 1_000);
    return () => window.clearInterval(timer);
  }, []);

  const units = [
    { key: "days", value: timeLeft ? String(timeLeft.days) : "—", label: t.hero.countdownUnits.days },
    {
      key: "hours",
      value: timeLeft ? String(timeLeft.hours).padStart(2, "0") : "—",
      label: t.hero.countdownUnits.hours,
    },
    {
      key: "minutes",
      value: timeLeft ? String(timeLeft.minutes).padStart(2, "0") : "—",
      label: t.hero.countdownUnits.minutes,
    },
    {
      key: "seconds",
      value: timeLeft ? String(timeLeft.seconds).padStart(2, "0") : "—",
      label: t.hero.countdownUnits.seconds,
    },
  ];

  return (
    <div aria-live="off" className="mx-auto mt-8 w-full max-w-md sm:inline-block sm:w-auto">
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-champagne">
        {t.hero.countdownLabel}
      </p>
      <div className="grid grid-cols-4 gap-2 sm:gap-4">
        {units.map((unit) => (
          <div
            key={unit.key}
            className="min-w-0 overflow-hidden rounded-xl border border-travertine/20 bg-aegean-deep/65 px-2 py-2.5 text-center backdrop-blur-md sm:min-w-[5.25rem] sm:px-4 sm:py-3"
          >
            <span className="block font-serif text-2xl font-semibold tabular-nums text-travertine sm:text-4xl">
              {unit.value}
            </span>
            <span className="mt-1 block truncate text-[9px] uppercase tracking-[0.08em] text-travertine/70 sm:text-[10px] sm:tracking-[0.16em]">
              {unit.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AccommodationsSection } from "@/components/AccommodationsSection";
import { ConciergeDrawer } from "@/components/ConciergeDrawer";
import { DiscretionBanner } from "@/components/DiscretionBanner";
import { EventTimeline } from "@/components/EventTimeline";
import { ExploreAthens } from "@/components/ExploreAthens";
import { Footer } from "@/components/Footer";
import { HeroSection } from "@/components/HeroSection";
import { ItineraryBuilder } from "@/components/ItineraryBuilder";
import { Navbar } from "@/components/Navbar";
import { RsvpModal } from "@/components/RsvpModal";
import { SafeModeView } from "@/components/SafeModeView";
import { VenueLogistics } from "@/components/VenueLogistics";
import { useLanguage } from "@/lib/i18n/context";
import type { ActivityId } from "@/lib/i18n/types";

const ITINERARY_STORAGE_KEY = "orion-athens-itinerary-v1";

const DEFAULT_DAY_PLAN: Record<string, ActivityId[]> = {
  "2027-03-25": ["acropolis-dawn", "plaka-anafiotika"],
  "2027-03-26": ["mesogaia-wineries"],
  "2027-03-27": ["poseidon-sunset"],
  "2027-03-28": ["vouliagmeni-lake"],
};

export default function HomePage() {
  const { t } = useLanguage();
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [safeMode, setSafeMode] = useState(false);
  const [rsvpOpen, setRsvpOpen] = useState(false);
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [prefilledPrompt, setPrefilledPrompt] = useState<string | null>(null);
  const [dayPlan, setDayPlan] =
    useState<Record<string, ActivityId[]>>(DEFAULT_DAY_PLAN);

  useEffect(() => {
    if (!safeMode) {
      document.title = t.meta.title;
    }
  }, [safeMode, t.meta.title]);

  // Hydrate saved itinerary from localStorage cleanly
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(ITINERARY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Record<string, ActivityId[]>;
        if (parsed && typeof parsed === "object") {
          setDayPlan(parsed);
        }
      }
    } catch {
      // Ignore storage read failures
    }
  }, []);

  const updateDayPlan = useCallback((next: Record<string, ActivityId[]>) => {
    setDayPlan(next);
    try {
      window.localStorage.setItem(ITINERARY_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage write failures
    }
  }, []);

  const selectedActivityIds = useMemo(
    () => Array.from(new Set(Object.values(dayPlan).flat())),
    [dayPlan]
  );

  const handleToggleActivity = useCallback(
    (activityId: ActivityId) => {
      const isPresent = Object.values(dayPlan).some((list) =>
        list.includes(activityId)
      );

      if (isPresent) {
        const next: Record<string, ActivityId[]> = {};
        for (const [day, list] of Object.entries(dayPlan)) {
          next[day] = list.filter((id) => id !== activityId);
        }
        updateDayPlan(next);
      } else {
        const targetDay =
          activityId === "mesogaia-wineries"
            ? "2027-03-26"
            : activityId === "poseidon-sunset"
            ? "2027-03-27"
            : "2027-03-25";
        const existing = dayPlan[targetDay] ?? [];
        updateDayPlan({
          ...dayPlan,
          [targetDay]: [...existing, activityId],
        });
      }
    },
    [dayPlan, updateDayPlan]
  );

  const handleOpenConciergeWithPrompt = useCallback((prompt: string) => {
    if (prompt.trim()) {
      setPrefilledPrompt(prompt);
    }
    setConciergeOpen(true);
  }, []);

  if (safeMode) {
    return <SafeModeView onExitSafeMode={() => setSafeMode(false)} />;
  }

  return (
    <div className="min-h-screen bg-travertine text-aegean">
      <DiscretionBanner
        dismissed={bannerDismissed}
        onDismiss={() => setBannerDismissed(true)}
        onEnableSafeMode={() => setSafeMode(true)}
      />

      <Navbar
        onOpenRsvp={() => setRsvpOpen(true)}
        onEnableSafeMode={() => setSafeMode(true)}
      />

      <main id="main-content">
        <HeroSection
          onOpenRsvp={() => setRsvpOpen(true)}
          onOpenConcierge={() => setConciergeOpen(true)}
        />

        <EventTimeline />

        <VenueLogistics />

        <ExploreAthens
          selectedActivityIds={selectedActivityIds}
          onToggleActivity={handleToggleActivity}
        />

        <ItineraryBuilder
          dayPlan={dayPlan}
          onUpdateDayPlan={updateDayPlan}
        />

        <AccommodationsSection
          onAskConcierge={handleOpenConciergeWithPrompt}
        />
      </main>

      <Footer />

      <RsvpModal open={rsvpOpen} onClose={() => setRsvpOpen(false)} />

      <ConciergeDrawer
        open={conciergeOpen}
        onOpenChange={setConciergeOpen}
        prefilledPrompt={prefilledPrompt}
        onConsumePrefilledPrompt={() => setPrefilledPrompt(null)}
      />
    </div>
  );
}

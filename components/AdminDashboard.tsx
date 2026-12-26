"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Bus,
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  Film,
  Heart,
  Image as ImageIcon,
  Lock,
  LogOut,
  MailCheck,
  MailWarning,
  PhoneCall,
  RefreshCw,
  Search,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";

interface MediaItem {
  fileId: string;
  originalName: string;
  contentType: string;
  sizeBytes: number;
  chunkCount: number;
  uploadedAt: string;
}

interface RsvpEntry {
  referenceId: string;
  submittedAt: string;
  locale: "en" | "de" | "fr";
  fullName: string;
  email: string;
  attending: boolean;
  partySize: number;
  dietary: string;
  shuttle: "none" | "syntagma" | "riviera";
  shuttleSeats: number;
  memory: string;
  media: MediaItem[];
  emailDeliveryMode?: string;
}

interface BookingEntry {
  referenceId: string;
  submittedAt: string;
  locale: "en" | "de" | "fr";
  guestLegalNames: string;
  guestEmail: string;
  guestPhone: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  childrenAges?: number[];
  rooms: number;
  departureAirport?: string;
  specialNotes?: string;
  selectedOption: {
    id: string;
    kind: "hotel" | "flight" | "package";
    title: string;
    subtitle: string;
    roomOrFareType: string;
    boardBasis: string;
    distanceToOrion: string;
    cancellationDeadline: string;
    ratehawkNetEur: number;
    bookingComPriceEur: number;
    savingsEur: number;
    savingsPercent: number;
    portalDeepLink: string;
  };
  deliveryMode: "resend" | "smtp" | "vault_only";
  recipientEmail: string;
  emailError?: string;
}

interface CallbackEntry {
  referenceId: string;
  submittedAt: string;
  locale: "en" | "de" | "fr";
  guestName: string;
  guestPhone: string;
  questionOrTopic: string;
  notes?: string;
  deliveryMode: "resend" | "smtp" | "vault_only";
  recipientEmail: string;
  emailError?: string;
}

interface SummaryStats {
  totalResponses: number;
  attendingResponses: number;
  attendingGuests: number;
  declinedResponses: number;
  syntagmaShuttleSeats: number;
  rivieraShuttleSeats: number;
  totalMediaFiles: number;
  totalBookings: number;
  totalCallbacks: number;
}

type ActiveTab = "rsvps" | "bookings" | "callbacks";
type FilterMode = "all" | "attending" | "declined" | "with_media";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function AdminDashboard() {
  const [authState, setAuthState] = useState<
    "loading" | "unconfigured" | "unauthenticated" | "authenticated"
  >("loading");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [storageMode, setStorageMode] = useState<"netlify-blobs" | "local-fs">(
    "netlify-blobs"
  );
  const [summary, setSummary] = useState<SummaryStats | null>(null);
  const [rsvps, setRsvps] = useState<RsvpEntry[]>([]);
  const [bookings, setBookings] = useState<BookingEntry[]>([]);
  const [callbacks, setCallbacks] = useState<CallbackEntry[]>([]);
  const [activeTab, setActiveTab] = useState<ActiveTab>("rsvps");
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterMode>("all");
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadRsvps = useCallback(async () => {
    setLoadingData(true);
    setDataError(null);
    try {
      const res = await fetch("/api/admin/rsvps", { cache: "no-store" });
      if (res.status === 401) {
        setAuthState("unauthenticated");
        return;
      }
      const json = (await res.json()) as {
        storageMode?: "netlify-blobs" | "local-fs";
        summary?: SummaryStats;
        rsvps?: RsvpEntry[];
        bookings?: BookingEntry[];
        callbacks?: CallbackEntry[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(json.error || "Failed to load RSVPs.");
      }
      setStorageMode(json.storageMode ?? "netlify-blobs");
      setSummary(json.summary ?? null);
      setRsvps(json.rsvps ?? []);
      setBookings(json.bookings ?? []);
      setCallbacks(json.callbacks ?? []);
    } catch (err) {
      setDataError(
        err instanceof Error ? err.message : "Failed to load RSVPs."
      );
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/auth", { cache: "no-store" });
        const json = (await res.json()) as {
          configured?: boolean;
          authenticated?: boolean;
        };
        if (!active) return;
        if (!json.configured) {
          setAuthState("unconfigured");
        } else if (json.authenticated) {
          setAuthState("authenticated");
          await loadRsvps();
        } else {
          setAuthState("unauthenticated");
        }
      } catch {
        if (active) setAuthState("unauthenticated");
      }
    })();
    return () => {
      active = false;
    };
  }, [loadRsvps]);

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setAuthError(null);
    setSigningIn(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(json.error || "Incorrect password.");
      }
      setPassword("");
      setAuthState("authenticated");
      await loadRsvps();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Sign-in failed.");
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthState("unauthenticated");
    setRsvps([]);
    setBookings([]);
    setCallbacks([]);
    setSummary(null);
  };

  const handleDeleteBooking = async (referenceId: string, guestNames: string) => {
    const confirmed = window.confirm(
      `Delete booking request ${referenceId} for ${guestNames}?`
    );
    if (!confirmed) return;
    setDeletingId(referenceId);
    try {
      const res = await fetch(
        `/api/admin/bookings/${encodeURIComponent(referenceId)}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error("Could not delete booking request.");
      await loadRsvps();
    } catch (err) {
      setDataError(
        err instanceof Error ? err.message : "Could not delete booking request."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeleteCallback = async (referenceId: string, guestName: string) => {
    const confirmed = window.confirm(
      `Delete callback request ${referenceId} from ${guestName}?`
    );
    if (!confirmed) return;
    setDeletingId(referenceId);
    try {
      const res = await fetch(
        `/api/admin/callbacks/${encodeURIComponent(referenceId)}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error("Could not delete callback request.");
      await loadRsvps();
    } catch (err) {
      setDataError(
        err instanceof Error ? err.message : "Could not delete callback request."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleDelete = async (referenceId: string, fullName: string) => {
    const confirmed = window.confirm(
      `Delete RSVP ${referenceId} from ${fullName} and all attached photos/videos? This cannot be undone.`
    );
    if (!confirmed) return;
    setDeletingId(referenceId);
    try {
      const res = await fetch(`/api/admin/rsvps/${encodeURIComponent(referenceId)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        throw new Error("Could not delete RSVP.");
      }
      await loadRsvps();
    } catch (err) {
      setDataError(
        err instanceof Error ? err.message : "Could not delete RSVP."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const filteredRsvps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rsvps.filter((r) => {
      if (filter === "attending" && !r.attending) return false;
      if (filter === "declined" && r.attending) return false;
      if (filter === "with_media" && (!r.media || r.media.length === 0)) {
        return false;
      }
      if (!q) return true;
      return (
        r.fullName.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.referenceId.toLowerCase().includes(q) ||
        r.dietary.toLowerCase().includes(q) ||
        r.memory.toLowerCase().includes(q)
      );
    });
  }, [rsvps, filter, search]);

  if (authState === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-travertine px-4 text-aegean">
        <p className="text-sm font-medium tracking-wide text-ink-muted">
          Loading organizer dashboard…
        </p>
      </div>
    );
  }

  if (authState === "unconfigured") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-travertine px-4 py-12 text-aegean">
        <div className="w-full max-w-lg rounded-3xl border border-stone bg-white p-8 shadow-lg">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-champagne/15 text-champagne">
            <Lock className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-5 font-serif text-3xl font-medium text-aegean">
            Organizer Password Required
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            To protect guest RSVPs, tribute messages, photos, and videos, add{" "}
            <code className="rounded bg-linen px-1.5 py-0.5 text-xs font-semibold text-aegean">
              ADMIN_DASHBOARD_PASSWORD
            </code>{" "}
            in your Netlify project&apos;s Environment Variables (or{" "}
            <code className="rounded bg-linen px-1.5 py-0.5 text-xs font-semibold text-aegean">
              .env.local
            </code>{" "}
            when testing locally), then redeploy.
          </p>
          <div className="mt-6">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full bg-aegean px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-travertine transition hover:bg-aegean-deep"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Portal
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (authState === "unauthenticated") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-travertine px-4 py-12 text-aegean">
        <div className="w-full max-w-md rounded-3xl border border-stone bg-white p-8 shadow-xl">
          <p className="font-script text-3xl text-aegean">MamaCatho</p>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-olive">
            Confidential Organizer Portal
          </p>
          <h1 className="mt-4 font-serif text-3xl font-medium text-aegean">
            Sign In
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Enter your organizer password to view RSVPs, export guest lists, and
            download tribute photos &amp; videos.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-aegean"
              >
                Organizer Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-xl border border-stone bg-travertine px-3.5 py-2.5 text-sm text-aegean outline-none focus:border-aegean"
              />
            </div>

            {authError && (
              <p
                role="alert"
                className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-800"
              >
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={signingIn}
              className="w-full rounded-full bg-aegean px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-travertine transition hover:bg-aegean-deep disabled:opacity-60 cursor-pointer"
            >
              {signingIn ? "Signing In…" : "Unlock Dashboard"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted transition hover:text-aegean"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Return to Guest Portal
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-travertine text-aegean">
      <header className="sticky top-0 z-30 border-b border-stone bg-travertine/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div>
              <p className="font-script text-2xl leading-none text-aegean">
                MamaCatho
              </p>
              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-olive">
                Organizer RSVP &amp; Tribute Vault
              </p>
            </div>
            <span className="hidden items-center gap-1.5 rounded-full border border-stone bg-white px-2.5 py-1 text-[11px] font-medium text-ink-muted sm:inline-flex">
              <Database className="h-3 w-3 text-olive" aria-hidden="true" />
              {storageMode === "netlify-blobs"
                ? "Netlify Blobs"
                : "Local Dev Store"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/api/admin/export"
              className="inline-flex items-center gap-1.5 rounded-full bg-champagne px-4 py-2 text-xs font-semibold text-aegean-deep transition hover:bg-[#d4b068]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Export CSV
            </a>
            <button
              type="button"
              onClick={loadRsvps}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 rounded-full border border-stone bg-white px-3.5 py-2 text-xs font-medium text-aegean transition hover:border-aegean cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loadingData ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              Refresh
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-stone bg-white px-3.5 py-2 text-xs font-medium text-aegean transition hover:border-aegean"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Portal
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-stone bg-white px-3.5 py-2 text-xs font-medium text-ink-muted transition hover:border-aegean hover:text-aegean cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* KPI Summary Strip */}
        {summary && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-2xl border border-stone bg-white p-4">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-olive">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                Guests Confirmed
              </p>
              <p className="mt-2 font-serif text-3xl font-semibold text-aegean">
                {summary.attendingGuests}
              </p>
            </div>
            <div className="rounded-2xl border border-stone bg-white p-4">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-olive">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Attending RSVPs
              </p>
              <p className="mt-2 font-serif text-3xl font-semibold text-aegean">
                {summary.attendingResponses}
              </p>
            </div>
            <div className="rounded-2xl border border-stone bg-white p-4">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Declined
              </p>
              <p className="mt-2 font-serif text-3xl font-semibold text-aegean">
                {summary.declinedResponses}
              </p>
            </div>
            <div className="rounded-2xl border border-stone bg-white p-4">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-olive">
                <Bus className="h-3.5 w-3.5" aria-hidden="true" />
                Syntagma Seats
              </p>
              <p className="mt-2 font-serif text-3xl font-semibold text-aegean">
                {summary.syntagmaShuttleSeats}
              </p>
            </div>
            <div className="rounded-2xl border border-stone bg-white p-4">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-olive">
                <Bus className="h-3.5 w-3.5" aria-hidden="true" />
                Riviera Seats
              </p>
              <p className="mt-2 font-serif text-3xl font-semibold text-aegean">
                {summary.rivieraShuttleSeats}
              </p>
            </div>
            <div className="rounded-2xl border border-stone bg-white p-4">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-champagne">
                <Film className="h-3.5 w-3.5" aria-hidden="true" />
                Photos &amp; Videos
              </p>
              <p className="mt-2 font-serif text-3xl font-semibold text-aegean">
                {summary.totalMediaFiles}
              </p>
            </div>
          </div>
        )}

        {/* Top Section Tabs */}
        <div className="mt-6 flex flex-wrap gap-2 border-b border-stone pb-4">
          <button
            type="button"
            onClick={() => setActiveTab("rsvps")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              activeTab === "rsvps"
                ? "bg-aegean text-travertine shadow-xs"
                : "border border-stone bg-white text-aegean hover:border-champagne"
            }`}
          >
            <Heart className="h-3.5 w-3.5" aria-hidden="true" />
            RSVPs &amp; Tributes ({rsvps.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("bookings")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              activeTab === "bookings"
                ? "bg-aegean text-travertine shadow-xs"
                : "border border-stone bg-white text-aegean hover:border-champagne"
            }`}
          >
            <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
            Hotel &amp; Flight Requests ({bookings.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("callbacks")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              activeTab === "callbacks"
                ? "bg-aegean text-travertine shadow-xs"
                : "border border-stone bg-white text-aegean hover:border-champagne"
            }`}
          >
            <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
            Callback Requests ({callbacks.length})
          </button>
        </div>

        {/* Filter & Search Bar (RSVPs Tab) */}
        {activeTab === "rsvps" && (
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "attending", label: "Attending" },
                  { id: "declined", label: "Declined" },
                  { id: "with_media", label: "With Media" },
                ] as Array<{ id: FilterMode; label: string }>
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    filter === item.id
                      ? "bg-aegean text-travertine"
                      : "border border-stone bg-white text-aegean hover:border-champagne"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, dietary…"
                className="w-full rounded-full border border-stone bg-white py-2 pl-9 pr-4 text-xs text-aegean outline-none focus:border-aegean"
              />
            </div>
          </div>
        )}

        {dataError && (
          <p
            role="alert"
            className="mt-5 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-800"
          >
            {dataError}
          </p>
        )}

        {/* Hotel & Flight Booking Requests Tab */}
        {activeTab === "bookings" && (
          <div className="mt-6 space-y-5">
            {bookings.length === 0 ? (
              <div className="rounded-3xl border border-stone bg-white p-12 text-center">
                <Building2
                  className="mx-auto h-8 w-8 text-champagne"
                  aria-hidden="true"
                />
                <h2 className="mt-3 font-serif text-2xl font-medium text-aegean">
                  No booking requests yet
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  When guests select a RateHawk hotel or flight through Tresor,
                  their complete booking dossier appears here immediately.
                </p>
              </div>
            ) : (
              bookings.map((b) => (
                <article
                  key={b.referenceId}
                  className="rounded-3xl border border-stone bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-linen px-2.5 py-0.5 text-[11px] font-semibold text-aegean">
                          {b.referenceId}
                        </span>
                        <span
                          title={b.emailError || undefined}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            b.deliveryMode === "resend" ||
                            b.deliveryMode === "smtp"
                              ? "bg-olive/15 text-olive"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {b.deliveryMode === "resend" ||
                          b.deliveryMode === "smtp" ? (
                            <>
                              <MailCheck className="h-3 w-3" aria-hidden="true" />
                              Email Sent
                            </>
                          ) : (
                            <>
                              <MailWarning className="h-3 w-3" aria-hidden="true" />
                              Vault Only
                            </>
                          )}
                        </span>
                        <span className="rounded-full border border-stone px-2 py-0.5 text-[10px] font-semibold uppercase text-ink-muted">
                          {b.locale}
                        </span>
                      </div>
                      <h2 className="mt-2 font-serif text-2xl font-medium text-aegean">
                        {b.guestLegalNames}
                      </h2>
                      <p className="text-xs text-ink-muted">
                        <a
                          href={`mailto:${b.guestEmail}`}
                          className="underline decoration-stone underline-offset-2 hover:text-aegean"
                        >
                          {b.guestEmail}
                        </a>{" "}
                        •{" "}
                        <a
                          href={`tel:${b.guestPhone}`}
                          className="underline decoration-stone underline-offset-2 hover:text-aegean"
                        >
                          {b.guestPhone}
                        </a>{" "}
                        • {formatDate(b.submittedAt)}
                      </p>
                      {b.emailError && (
                        <p className="mt-1.5 text-[11px] text-amber-700">
                          Email delivery note: {b.emailError}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={deletingId === b.referenceId}
                      onClick={() =>
                        handleDeleteBooking(b.referenceId, b.guestLegalNames)
                      }
                      className="inline-flex items-center gap-1.5 rounded-full border border-stone px-3 py-1.5 text-xs font-medium text-ink-muted transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  </div>

                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div className="rounded-2xl bg-linen p-4 text-xs">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-olive">
                        Selected RateHawk Option
                      </p>
                      <p className="mt-1 font-serif text-xl font-medium text-aegean">
                        {b.selectedOption.title}
                      </p>
                      <p className="text-ink-muted">{b.selectedOption.subtitle}</p>
                      <p className="mt-2 font-medium text-aegean">
                        {b.selectedOption.roomOrFareType} •{" "}
                        {b.selectedOption.boardBasis}
                      </p>
                      <p className="mt-1 text-ink-muted">
                        {b.selectedOption.distanceToOrion} •{" "}
                        {b.selectedOption.cancellationDeadline}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-linen p-4 text-xs">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-olive">
                        Stay &amp; Pricing Summary
                      </p>
                      <p className="mt-1 font-medium text-aegean">
                        {b.checkIn} → {b.checkOut} • {b.adults} Adult(s) •{" "}
                        {b.rooms} Room(s)
                      </p>
                      {b.departureAirport && (
                        <p className="mt-1 text-ink-muted">
                          Departure: {b.departureAirport}
                        </p>
                      )}
                      {b.specialNotes && (
                        <p className="mt-1 text-ink-muted">
                          Notes: {b.specialNotes}
                        </p>
                      )}
                      <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
                        <span className="font-serif text-2xl font-semibold text-aegean">
                          €{b.selectedOption.ratehawkNetEur}
                        </span>
                        <span className="text-xs text-ink-muted line-through">
                          €{b.selectedOption.bookingComPriceEur}
                        </span>
                        <span className="rounded-full bg-olive/15 px-2 py-0.5 text-[11px] font-semibold text-olive">
                          Save €{b.selectedOption.savingsEur} (
                          {b.selectedOption.savingsPercent}%)
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4">
                    <a
                      href={b.selectedOption.portalDeepLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-aegean px-5 py-2.5 text-xs font-semibold text-travertine transition hover:bg-aegean-deep"
                    >
                      Open in RateHawk Portal
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {/* Callback Requests Tab */}
        {activeTab === "callbacks" && (
          <div className="mt-6 space-y-4">
            {callbacks.length === 0 ? (
              <div className="rounded-3xl border border-stone bg-white p-12 text-center">
                <PhoneCall
                  className="mx-auto h-8 w-8 text-champagne"
                  aria-hidden="true"
                />
                <h2 className="mt-3 font-serif text-2xl font-medium text-aegean">
                  No callback requests yet
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  When Tresor logs a guest&apos;s phone number for a follow-up
                  call, it appears here.
                </p>
              </div>
            ) : (
              callbacks.map((cb) => (
                <article
                  key={cb.referenceId}
                  className="rounded-3xl border border-stone bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-linen px-2.5 py-0.5 text-[11px] font-semibold text-aegean">
                          {cb.referenceId}
                        </span>
                        <span
                          title={cb.emailError || undefined}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            cb.deliveryMode === "resend" ||
                            cb.deliveryMode === "smtp"
                              ? "bg-olive/15 text-olive"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {cb.deliveryMode === "resend" ||
                          cb.deliveryMode === "smtp"
                            ? "Email Sent"
                            : "Vault Only"}
                        </span>
                      </div>
                      <h2 className="mt-2 font-serif text-2xl font-medium text-aegean">
                        {cb.guestName}
                      </h2>
                      <p className="text-xs text-ink-muted">
                        <a
                          href={`tel:${cb.guestPhone}`}
                          className="font-semibold text-aegean underline decoration-stone underline-offset-2"
                        >
                          {cb.guestPhone}
                        </a>{" "}
                        • {cb.locale.toUpperCase()} •{" "}
                        {formatDate(cb.submittedAt)}
                      </p>
                      <p className="mt-3 text-sm text-aegean">
                        {cb.questionOrTopic}
                      </p>
                      {cb.notes && (
                        <p className="mt-1 text-xs text-ink-muted">{cb.notes}</p>
                      )}
                      {cb.emailError && (
                        <p className="mt-1.5 text-[11px] text-amber-700">
                          Email delivery note: {cb.emailError}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={deletingId === cb.referenceId}
                      onClick={() =>
                        handleDeleteCallback(cb.referenceId, cb.guestName)
                      }
                      className="inline-flex items-center gap-1.5 rounded-full border border-stone px-3 py-1.5 text-xs font-medium text-ink-muted transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {/* RSVP List */}
        {activeTab === "rsvps" && (
        <div className="mt-6 space-y-5">
          {filteredRsvps.length === 0 ? (
            <div className="rounded-3xl border border-stone bg-white p-12 text-center">
              <Heart
                className="mx-auto h-8 w-8 text-champagne"
                aria-hidden="true"
              />
              <h2 className="mt-3 font-serif text-2xl font-medium text-aegean">
                {rsvps.length === 0
                  ? "No RSVPs received yet"
                  : "No matching RSVPs"}
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                {rsvps.length === 0
                  ? "When guests submit the RSVP & Secret Tribute form, their responses and uploaded media will appear right here."
                  : "Try clearing your search or switching the filter above."}
              </p>
            </div>
          ) : (
            filteredRsvps.map((entry) => (
              <article
                key={entry.referenceId}
                className="rounded-3xl border border-stone bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-0.5 text-[11px] font-semibold ${
                          entry.attending
                            ? "bg-olive/15 text-olive"
                            : "bg-stone/70 text-ink-muted"
                        }`}
                      >
                        {entry.attending
                          ? `Attending • ${entry.partySize} Guest${entry.partySize === 1 ? "" : "s"}`
                          : "Declined (Tribute Only)"}
                      </span>
                      <span className="rounded-full bg-linen px-2.5 py-0.5 text-[11px] font-semibold text-aegean">
                        {entry.referenceId}
                      </span>
                      <span className="rounded-full border border-stone px-2 py-0.5 text-[10px] font-semibold uppercase text-ink-muted">
                        {entry.locale}
                      </span>
                    </div>
                    <h2 className="mt-2 font-serif text-2xl font-medium text-aegean">
                      {entry.fullName}
                    </h2>
                    <p className="text-xs text-ink-muted">
                      <a
                        href={`mailto:${entry.email}`}
                        className="underline decoration-stone underline-offset-2 hover:text-aegean"
                      >
                        {entry.email}
                      </a>{" "}
                      • Submitted {formatDate(entry.submittedAt)}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={deletingId === entry.referenceId}
                    onClick={() =>
                      handleDelete(entry.referenceId, entry.fullName)
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border border-stone px-3 py-1.5 text-xs font-medium text-ink-muted transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {deletingId === entry.referenceId ? "Deleting…" : "Delete"}
                  </button>
                </div>

                {entry.attending && (
                  <div className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
                    <div className="rounded-xl bg-linen px-4 py-3">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-olive">
                        Shuttle
                      </p>
                      <p className="mt-1 font-medium text-aegean">
                        {entry.shuttle === "syntagma"
                          ? `Central Athens (Syntagma) — ${entry.shuttleSeats} seat(s)`
                          : entry.shuttle === "riviera"
                            ? `Athens Riviera — ${entry.shuttleSeats} seat(s)`
                            : "Own Transport / Parking"}
                      </p>
                    </div>
                    <div className="rounded-xl bg-linen px-4 py-3">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-olive">
                        Dietary Notes
                      </p>
                      <p className="mt-1 font-medium text-aegean">
                        {entry.dietary || "None specified"}
                      </p>
                    </div>
                  </div>
                )}

                {entry.memory && (
                  <div className="mt-4 rounded-2xl border border-stone border-l-4 border-l-champagne bg-travertine px-5 py-4">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-olive">
                      Secret Tribute Message
                    </p>
                    <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-aegean">
                      {entry.memory}
                    </p>
                  </div>
                )}

                {entry.media && entry.media.length > 0 && (
                  <div className="mt-5">
                    <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-olive">
                      Attached Photos &amp; Videos ({entry.media.length})
                    </p>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {entry.media.map((m) => {
                        const isVideo = m.contentType.startsWith("video/");
                        const inlineUrl = `/api/admin/media/${encodeURIComponent(m.fileId)}`;
                        const downloadUrl = `${inlineUrl}?download=1`;
                        return (
                          <div
                            key={m.fileId}
                            className="overflow-hidden rounded-2xl border border-stone bg-linen"
                          >
                            <div className="aspect-video bg-aegean/10">
                              {isVideo ? (
                                <video
                                  controls
                                  preload="metadata"
                                  src={inlineUrl}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <img
                                  src={inlineUrl}
                                  alt={m.originalName}
                                  loading="lazy"
                                  className="h-full w-full object-cover"
                                />
                              )}
                            </div>
                            <div className="flex items-center justify-between gap-2 p-3">
                              <div className="min-w-0">
                                <p className="flex items-center gap-1.5 truncate text-xs font-semibold text-aegean">
                                  {isVideo ? (
                                    <Film
                                      className="h-3.5 w-3.5 shrink-0 text-olive"
                                      aria-hidden="true"
                                    />
                                  ) : (
                                    <ImageIcon
                                      className="h-3.5 w-3.5 shrink-0 text-olive"
                                      aria-hidden="true"
                                    />
                                  )}
                                  <span className="truncate">
                                    {m.originalName}
                                  </span>
                                </p>
                                <p className="mt-0.5 text-[11px] text-ink-muted">
                                  {formatBytes(m.sizeBytes)}
                                </p>
                              </div>
                              <a
                                href={downloadUrl}
                                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-aegean px-3 py-1.5 text-[11px] font-semibold text-travertine transition hover:bg-aegean-deep"
                              >
                                <Download
                                  className="h-3 w-3"
                                  aria-hidden="true"
                                />
                                Save
                              </a>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </article>
            ))
          )}
        </div>
        )}
      </main>
    </div>
  );
}

"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import {
  DefaultChatTransport,
  getToolName,
  isToolUIPart,
  type UIMessage,
} from "ai";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ExternalLink,
  Loader2,
  MapPin,
  Plane,
  RotateCcw,
  Send,
  ShieldCheck,
  Star,
  X,
} from "lucide-react";
import type {
  BookingComparisonResult,
  ComparedTravelOption,
} from "@/lib/booking-compare";
import type {
  BookingHandoffResult,
  FollowUpCallbackResult,
} from "@/lib/email-handoff";
import { useLanguage } from "@/lib/i18n/context";
import type { RateHawkScanResult } from "@/lib/ratehawk-scanner";

interface ConciergeDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  prefilledPrompt: string | null;
  onConsumePrefilledPrompt: () => void;
}

interface ActiveSearchContext {
  checkIn: string;
  checkOut: string;
  adults: number;
  childrenAges: number[];
  rooms: number;
  departureAirport?: string;
}

function renderFormattedText(text: string): React.ReactNode {
  const segments = text.split(/(\*\*[^*]+\*\*)/g);
  return segments.map((seg, idx) => {
    if (seg.startsWith("**") && seg.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-aegean">
          {seg.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{seg}</React.Fragment>;
  });
}

export function ConciergeDrawer({
  open,
  onOpenChange,
  prefilledPrompt,
  onConsumePrefilledPrompt,
}: ConciergeDrawerProps) {
  const { locale, t } = useLanguage();
  const [input, setInput] = useState("");
  const [selectedOption, setSelectedOption] =
    useState<ComparedTravelOption | null>(null);
  const [searchContext, setSearchContext] = useState<ActiveSearchContext>({
    checkIn: "2027-03-25",
    checkOut: "2027-03-28",
    adults: 2,
    childrenAges: [],
    rooms: 1,
  });

  // Handoff state machine: 'idle' | 'details' | 'summary' | 'confirmed'
  const [handoffStage, setHandoffStage] = useState<
    "idle" | "details" | "summary" | "confirmed"
  >("idle");
  const [guestLegalNames, setGuestLegalNames] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [specialNotes, setSpecialNotes] = useState("");
  const [handoffLoading, setHandoffLoading] = useState(false);
  const [handoffError, setHandoffError] = useState<string | null>(null);
  const [handoffReceipt, setHandoffReceipt] =
    useState<BookingHandoffResult | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/concierge",
      }),
    []
  );

  const { messages, setMessages, sendMessage, status, error } = useChat({
    transport,
  });

  const isBusy = status === "submitted" || status === "streaming";

  // Sync latest scan search parameters from tool outputs
  useEffect(() => {
    for (const msg of messages) {
      for (const part of msg.parts ?? []) {
        if (isToolUIPart(part) && part.state === "output-available") {
          const name = getToolName(part);
          if (name === "scan_ratehawk_portal" && part.output) {
            const scan = part.output as RateHawkScanResult;
            if (scan.searchSummary) {
              setSearchContext({
                checkIn: scan.searchSummary.checkIn,
                checkOut: scan.searchSummary.checkOut,
                adults: scan.searchSummary.adults,
                childrenAges: scan.searchSummary.childrenAges ?? [],
                rooms: scan.searchSummary.rooms,
                departureAirport: scan.searchSummary.departureAirport,
              });
            }
          }
        }
      }
    }
  }, [messages]);

  // Auto-send prefilled prompt when triggered from Accommodations section
  useEffect(() => {
    if (open && prefilledPrompt) {
      const promptToSend = prefilledPrompt;
      onConsumePrefilledPrompt();
      void sendMessage({ text: promptToSend }, { body: { locale } });
    }
  }, [open, prefilledPrompt, onConsumePrefilledPrompt, sendMessage, locale]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, handoffStage, selectedOption, isBusy]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isBusy) return;
    setInput("");
    void sendMessage({ text: trimmed }, { body: { locale } });
  };

  const handleQuickPrompt = (prompt: string) => {
    if (isBusy) return;
    void sendMessage({ text: prompt }, { body: { locale } });
  };

  const handleSelectOption = (option: ComparedTravelOption) => {
    setSelectedOption(option);
    setHandoffStage("details");
    setHandoffError(null);
    setHandoffReceipt(null);
  };

  const handleReviewSummary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestLegalNames.trim() || !guestEmail.includes("@") || !guestPhone.trim()) {
      setHandoffError(t.rsvpModal.validationRequired);
      return;
    }
    setHandoffError(null);
    setHandoffStage("summary");
  };

  const handleConfirmHandoff = async () => {
    if (!selectedOption) return;
    setHandoffLoading(true);
    setHandoffError(null);
    try {
      const res = await fetch("/api/concierge/handoff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestLegalNames: guestLegalNames.trim(),
          guestEmail: guestEmail.trim(),
          guestPhone: guestPhone.trim(),
          locale,
          checkIn: searchContext.checkIn,
          checkOut: searchContext.checkOut,
          adults: searchContext.adults,
          childrenAges: searchContext.childrenAges,
          rooms: searchContext.rooms,
          departureAirport: searchContext.departureAirport,
          specialNotes: specialNotes.trim() || undefined,
          selectedOption: {
            id: selectedOption.id,
            kind: selectedOption.kind,
            title: selectedOption.title,
            subtitle: selectedOption.subtitle,
            roomOrFareType: selectedOption.roomOrFareType,
            boardBasis: selectedOption.boardBasis,
            distanceToOrion: selectedOption.distanceToOrion,
            cancellationDeadline: selectedOption.cancellationDeadline,
            ratehawkNetEur: selectedOption.ratehawkNetEur,
            bookingComPriceEur: selectedOption.bookingComPriceEur,
            savingsEur: selectedOption.savingsEur,
            savingsPercent: selectedOption.savingsPercent,
            portalDeepLink: selectedOption.portalDeepLink,
          },
        }),
      });
      const json = (await res.json()) as BookingHandoffResult & {
        error?: string;
      };
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Dispatch failed");
      }
      setHandoffReceipt(json);
      setHandoffStage("confirmed");
    } catch (err) {
      setHandoffError(
        err instanceof Error ? err.message : "Failed to dispatch booking dossier"
      );
    } finally {
      setHandoffLoading(false);
    }
  };

  const handleResetChat = () => {
    setMessages([]);
    setSelectedOption(null);
    setHandoffStage("idle");
    setHandoffReceipt(null);
    setHandoffError(null);
  };

  return (
    <>
      {/* Persistent Floating Bottom-Right FAB */}
      {!open && (
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          data-no-print="true"
          className="no-print group fixed bottom-3.5 right-3.5 z-40 flex items-center gap-2.5 rounded-full border border-champagne/70 bg-aegean p-1.5 pr-4 text-left text-travertine shadow-2xl transition hover:scale-[1.03] hover:bg-aegean-deep sm:bottom-5 sm:right-5 sm:gap-3 sm:p-2 sm:pr-5 cursor-pointer"
        >
          <span className="relative h-9 w-9 shrink-0 sm:h-11 sm:w-11">
            <img
              src="/images/tresor-avatar.jpg"
              alt="Tresor"
              className="h-9 w-9 rounded-full border-2 border-champagne object-cover object-top transition duration-300 group-hover:scale-105 sm:h-11 sm:w-11"
            />
            <span
              aria-hidden="true"
              className="absolute bottom-0 right-0 flex h-3 w-3"
            >
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-aegean bg-emerald-400" />
            </span>
          </span>
          <span>
            <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-travertine">
              {t.concierge.fabLabel}
            </span>
            <span className="block text-[11px] text-champagne">
              {t.concierge.fabSubLabel}
            </span>
          </span>
        </button>
      )}

      {/* AI Travel Concierge Drawer */}
      {open && (
        <aside
          aria-label={t.concierge.drawerTitle}
          data-no-print="true"
          className="no-print fixed bottom-0 right-0 z-50 flex h-[92dvh] w-full flex-col border-l border-t border-stone bg-travertine shadow-2xl sm:bottom-5 sm:right-5 sm:h-[min(86dvh,760px)] sm:w-[480px] sm:rounded-3xl sm:border"
        >
          {/* Drawer Header */}
          <div className="flex items-center justify-between border-b border-stone bg-aegean px-5 py-4 text-travertine sm:rounded-t-3xl">
            <div className="flex items-center gap-3">
              <span className="relative h-11 w-11 shrink-0">
                <img
                  src="/images/tresor-avatar.jpg"
                  alt="Tresor"
                  className="h-11 w-11 rounded-full border-2 border-champagne/80 object-cover object-top"
                />
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-aegean bg-emerald-400"
                />
              </span>
              <div className="min-w-0">
                <h2 className="font-serif text-lg font-medium leading-snug sm:text-xl">
                  {t.concierge.drawerTitle}
                </h2>
                <p className="mt-0.5 text-[11px] text-champagne">
                  {t.concierge.drawerSubtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={handleResetChat}
                  title={t.concierge.resetLabel}
                  aria-label={t.concierge.resetLabel}
                  className="rounded-full p-2 text-travertine/75 transition hover:bg-travertine/10 hover:text-travertine cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label={t.concierge.closeLabel}
                className="rounded-full p-2 text-travertine/75 transition hover:bg-travertine/10 hover:text-travertine cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Scrollable Message Stream */}
          <div
            ref={scrollRef}
            className="modal-scroll-area flex-1 space-y-4 overflow-y-auto px-4 py-5"
          >
            {/* Welcome Bubble */}
            <div className="flex items-start gap-2.5">
              <img
                src="/images/tresor-avatar.jpg"
                alt="Tresor"
                className="mt-0.5 h-7 w-7 shrink-0 rounded-full border border-champagne/60 object-cover object-top"
              />
              <div className="flex-1 rounded-2xl rounded-tl-sm border border-stone bg-white p-4 text-xs leading-relaxed text-aegean shadow-xs sm:text-sm">
                <div className="whitespace-pre-line">
                  {renderFormattedText(t.concierge.welcomeMessage)}
                </div>

                {messages.length === 0 && (
                  <div className="mt-4 flex flex-col gap-2">
                    {t.concierge.quickPrompts.map((qp) => (
                      <button
                        key={qp.label}
                        type="button"
                        onClick={() => handleQuickPrompt(qp.prompt)}
                        className="flex items-center justify-between rounded-xl border border-stone bg-linen/70 px-3.5 py-2.5 text-left text-xs font-medium text-aegean transition hover:border-champagne hover:bg-linen cursor-pointer"
                      >
                        <span>{qp.label}</span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-olive" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Dynamic Conversation Messages */}
            {messages.map((message: UIMessage) => {
              const isUser = message.role === "user";

              return (
                <div
                  key={message.id}
                  className={`flex flex-col gap-2.5 ${
                    isUser ? "items-end" : "items-start"
                  }`}
                >
                  {(message.parts ?? []).map((part, idx) => {
                    if (part.type === "text" && part.text.trim()) {
                      if (isUser) {
                        return (
                          <div
                            key={idx}
                            className="max-w-[88%] whitespace-pre-line rounded-2xl rounded-tr-sm bg-aegean px-4 py-3 text-xs leading-relaxed text-travertine shadow-xs sm:text-sm"
                          >
                            {part.text}
                          </div>
                        );
                      }
                      return (
                        <div key={idx} className="flex max-w-[95%] items-start gap-2.5">
                          <img
                            src="/images/tresor-avatar.jpg"
                            alt="Tresor"
                            className="mt-0.5 h-7 w-7 shrink-0 rounded-full border border-champagne/60 object-cover object-top"
                          />
                          <div className="whitespace-pre-line rounded-2xl rounded-tl-sm border border-stone bg-white px-4 py-3 text-xs leading-relaxed text-aegean shadow-xs sm:text-sm">
                            {renderFormattedText(part.text)}
                          </div>
                        </div>
                      );
                    }

                    if (isToolUIPart(part)) {
                      const toolName = getToolName(part);

                      if (toolName === "scan_ratehawk_portal") {
                        if (part.state !== "output-available") {
                          return (
                            <div
                              key={idx}
                              className="flex items-center gap-2 rounded-xl border border-stone bg-linen px-3.5 py-2 text-xs text-aegean"
                            >
                              <Loader2
                                className="h-3.5 w-3.5 animate-spin text-olive"
                                aria-hidden="true"
                              />
                              <span>{t.concierge.scanningRatehawk}</span>
                            </div>
                          );
                        }
                        const scanOut = part.output as RateHawkScanResult;
                        if (scanOut.mode === "mock_dev") {
                          return (
                            <p
                              key={idx}
                              className="rounded-xl border border-champagne/40 bg-champagne/10 px-3 py-1.5 text-[11px] text-aegean/80"
                            >
                              {t.concierge.mockModeNotice}
                            </p>
                          );
                        }
                        return null;
                      }

                      if (toolName === "compare_booking_com_prices") {
                        if (part.state !== "output-available") {
                          return (
                            <div
                              key={idx}
                              className="flex items-center gap-2 rounded-xl border border-stone bg-linen px-3.5 py-2 text-xs text-aegean"
                            >
                              <Loader2
                                className="h-3.5 w-3.5 animate-spin text-champagne"
                                aria-hidden="true"
                              />
                              <span>{t.concierge.comparingBooking}</span>
                            </div>
                          );
                        }

                        const comparison = part.output as BookingComparisonResult;
                        return (
                          <div key={idx} className="w-full space-y-3">
                            {comparison.options.map((opt) => {
                              const isChosen = selectedOption?.id === opt.id;
                              return (
                                <div
                                  key={opt.id}
                                  className={`overflow-hidden rounded-2xl border bg-white p-4 shadow-xs transition ${
                                    isChosen
                                      ? "border-olive ring-2 ring-olive/20"
                                      : "border-stone hover:border-champagne"
                                  }`}
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-olive">
                                        {opt.kind === "flight" ? (
                                          <Plane className="h-3 w-3" aria-hidden="true" />
                                        ) : (
                                          <Building2 className="h-3 w-3" aria-hidden="true" />
                                        )}
                                        <span>{opt.subtitle}</span>
                                      </div>
                                      <h4 className="mt-1 font-serif text-lg font-semibold leading-snug text-aegean">
                                        {opt.title}
                                      </h4>
                                    </div>

                                    {opt.starRating && (
                                      <span className="flex shrink-0 items-center gap-0.5 text-champagne">
                                        {Array.from({ length: opt.starRating }).map(
                                          (_, sIdx) => (
                                            <Star
                                              key={sIdx}
                                              className="h-3 w-3 fill-current"
                                              aria-hidden="true"
                                            />
                                          )
                                        )}
                                      </span>
                                    )}
                                  </div>

                                  <p className="mt-1.5 text-xs text-ink-muted">
                                    {opt.roomOrFareType} • {opt.boardBasis}
                                  </p>

                                  <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-medium text-aegean/85">
                                    <MapPin
                                      className="h-3.5 w-3.5 shrink-0 text-olive"
                                      aria-hidden="true"
                                    />
                                    <span>{opt.distanceToOrion}</span>
                                  </div>

                                  <p className="mt-1 text-[11px] text-ink-muted">
                                    {t.concierge.cancellationLabel}:{" "}
                                    {opt.cancellationDeadline}
                                  </p>

                                  {/* RateHawk vs Booking.com Comparison Box */}
                                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-linen px-3.5 py-2.5">
                                    <div>
                                      <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-olive">
                                        {t.concierge.ratehawkRateLabel}
                                      </span>
                                      <div className="flex items-baseline gap-2">
                                        <span className="font-serif text-2xl font-bold text-aegean">
                                          €{opt.ratehawkNetEur}
                                        </span>
                                        <span className="text-xs text-ink-muted line-through">
                                          {t.concierge.bookingComLabel}: €
                                          {opt.bookingComPriceEur}
                                        </span>
                                      </div>
                                    </div>

                                    <span className="rounded-full bg-olive px-3 py-1 text-[11px] font-semibold text-travertine">
                                      {t.concierge.saveBadgePrefix} €{opt.savingsEur}{" "}
                                      ({opt.savingsPercent}%)
                                    </span>
                                  </div>

                                  <div className="mt-3 flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => handleSelectOption(opt)}
                                      className={`flex-1 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] transition cursor-pointer ${
                                        isChosen
                                          ? "bg-olive text-travertine"
                                          : "bg-aegean text-travertine hover:bg-aegean-deep"
                                      }`}
                                    >
                                      {isChosen
                                        ? t.concierge.selectedOptionButton
                                        : t.concierge.selectOptionButton}
                                    </button>
                                    <a
                                      href={opt.portalDeepLink}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      title={t.concierge.openPortalLink}
                                      aria-label={t.concierge.openPortalLink}
                                      className="inline-flex items-center justify-center rounded-full border border-stone p-2 text-aegean transition hover:border-aegean"
                                    >
                                      <ExternalLink
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                      />
                                    </a>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        );
                      }

                      if (
                        toolName === "dispatch_booking_request_email" &&
                        part.state === "output-available"
                      ) {
                        const receipt = part.output as BookingHandoffResult;
                        return (
                          <div
                            key={idx}
                            className="w-full rounded-2xl border border-olive/40 bg-olive/10 p-4 text-xs text-aegean"
                          >
                            <p className="font-semibold text-olive">
                              {t.concierge.handoffSuccessTitle} ({receipt.referenceId})
                            </p>
                            <p className="mt-1 text-ink-muted">{receipt.message}</p>
                          </div>
                        );
                      }

                      if (toolName === "request_follow_up_call") {
                        if (part.state !== "output-available") {
                          return (
                            <div
                              key={idx}
                              className="flex items-center gap-2 rounded-xl border border-stone bg-linen px-3.5 py-2 text-xs text-aegean"
                            >
                              <Loader2
                                className="h-3.5 w-3.5 animate-spin text-olive"
                                aria-hidden="true"
                              />
                              <span>{t.concierge.loggingCallback}</span>
                            </div>
                          );
                        }
                        const cb = part.output as FollowUpCallbackResult;
                        return (
                          <div
                            key={idx}
                            className="w-full rounded-2xl border border-champagne/60 bg-linen p-4 text-xs text-aegean shadow-xs"
                          >
                            <div className="flex items-center gap-2 font-semibold text-olive">
                              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                              <span>{t.concierge.callbackSuccessTitle}</span>
                            </div>
                            <p className="mt-1.5 text-ink-muted">
                              {t.concierge.callbackSuccessBody}
                            </p>
                            <div className="mt-2.5 flex flex-wrap gap-3 rounded-xl bg-white px-3 py-2 text-[11px]">
                              <span>
                                <strong>{t.concierge.callbackPhoneLabel}:</strong>{" "}
                                {cb.guestPhone}
                              </span>
                              <span>
                                <strong>{t.concierge.callbackRefLabel}:</strong>{" "}
                                {cb.referenceId}
                              </span>
                            </div>
                          </div>
                        );
                      }
                    }

                    return null;
                  })}
                </div>
              );
            })}

            {isBusy && (
              <div className="flex items-center gap-2 text-xs text-ink-muted">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-olive" aria-hidden="true" />
                <span>Tresor...</span>
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                {error.message}
              </div>
            )}

            {/* Step 1 of Selected Option Handoff: Passenger Legal Details Form */}
            {selectedOption && handoffStage === "details" && (
              <form
                onSubmit={handleReviewSummary}
                className="rounded-2xl border border-champagne bg-white p-4 shadow-sm"
              >
                <div className="flex items-center gap-2 text-aegean">
                  <ShieldCheck className="h-4 w-4 text-olive" aria-hidden="true" />
                  <h3 className="font-serif text-xl font-medium">
                    {t.concierge.passengerFormTitle}
                  </h3>
                </div>
                <p className="mt-1 text-xs text-ink-muted">
                  {t.concierge.passengerFormSubtitle}
                </p>

                <div className="mt-3.5 space-y-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.1em] text-aegean">
                      {t.concierge.legalNameLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={guestLegalNames}
                      onChange={(e) => setGuestLegalNames(e.target.value)}
                      placeholder={t.concierge.legalNamePlaceholder}
                      className="w-full rounded-xl border border-stone bg-travertine px-3 py-2 text-xs text-aegean outline-none focus:border-aegean"
                    />
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.1em] text-aegean">
                        {t.concierge.guestEmailLabel}
                      </label>
                      <input
                        type="email"
                        required
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        placeholder={t.concierge.guestEmailPlaceholder}
                        className="w-full rounded-xl border border-stone bg-travertine px-3 py-2 text-xs text-aegean outline-none focus:border-aegean"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.1em] text-aegean">
                        {t.concierge.phoneLabel}
                      </label>
                      <input
                        type="tel"
                        required
                        value={guestPhone}
                        onChange={(e) => setGuestPhone(e.target.value)}
                        placeholder={t.concierge.phonePlaceholder}
                        className="w-full rounded-xl border border-stone bg-travertine px-3 py-2 text-xs text-aegean outline-none focus:border-aegean"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.1em] text-aegean">
                      {t.concierge.specialNotesLabel}
                    </label>
                    <input
                      type="text"
                      value={specialNotes}
                      onChange={(e) => setSpecialNotes(e.target.value)}
                      placeholder={t.concierge.specialNotesPlaceholder}
                      className="w-full rounded-xl border border-stone bg-travertine px-3 py-2 text-xs text-aegean outline-none focus:border-aegean"
                    />
                  </div>
                </div>

                {handoffError && (
                  <p className="mt-2.5 text-xs font-medium text-red-700">
                    {handoffError}
                  </p>
                )}

                <button
                  type="submit"
                  className="mt-4 w-full rounded-full bg-aegean px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-travertine transition hover:bg-aegean-deep cursor-pointer"
                >
                  {t.concierge.reviewSummaryButton}
                </button>
              </form>
            )}

            {/* Step 2 of Handoff: Final Selection Summary Card */}
            {selectedOption && handoffStage === "summary" && (
              <div className="rounded-2xl border border-champagne bg-white p-4 shadow-md">
                <h3 className="font-serif text-xl font-semibold text-aegean">
                  {t.concierge.summaryCardTitle}
                </h3>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {t.concierge.summaryCardSubtitle}
                </p>

                <dl className="mt-3.5 space-y-2 rounded-xl bg-linen p-3.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-ink-muted">{t.concierge.summaryGuestLabel}:</dt>
                    <dd className="text-right font-semibold text-aegean">
                      {guestLegalNames}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-ink-muted">{t.concierge.summaryDatesLabel}:</dt>
                    <dd className="font-medium text-aegean">
                      {searchContext.checkIn} → {searchContext.checkOut}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-ink-muted">{t.concierge.summaryPartyLabel}:</dt>
                    <dd className="font-medium text-aegean">
                      {searchContext.adults}A / {searchContext.rooms}R
                    </dd>
                  </div>
                  <div className="border-t border-stone pt-2">
                    <p className="font-semibold text-aegean">{selectedOption.title}</p>
                    <p className="text-[11px] text-ink-muted">
                      {selectedOption.roomOrFareType}
                    </p>
                  </div>
                  <div className="flex justify-between gap-2 pt-1">
                    <dt className="text-ink-muted">{t.concierge.summaryRatehawkLabel}:</dt>
                    <dd className="font-serif text-lg font-bold text-aegean">
                      €{selectedOption.ratehawkNetEur}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-ink-muted">{t.concierge.summarySavingsLabel}:</dt>
                    <dd className="font-semibold text-olive">
                      €{selectedOption.savingsEur} ({selectedOption.savingsPercent}%)
                    </dd>
                  </div>
                </dl>

                {handoffError && (
                  <p className="mt-2.5 text-xs font-medium text-red-700">
                    {handoffError}
                  </p>
                )}

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setHandoffStage("details")}
                    disabled={handoffLoading}
                    className="rounded-full border border-stone px-4 py-2.5 text-xs font-medium text-aegean transition hover:border-aegean cursor-pointer"
                  >
                    {t.concierge.editDetailsButton}
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmHandoff}
                    disabled={handoffLoading}
                    className="flex-1 rounded-full bg-champagne px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-aegean-deep transition hover:bg-[#d4b068] disabled:opacity-60 cursor-pointer"
                  >
                    {handoffLoading
                      ? t.concierge.submittingHandoffButton
                      : t.concierge.confirmHandoffButton}
                  </button>
                </div>
              </div>
            )}

            {/* Step 3 of Handoff: Confirmed Organizer Dispatch Receipt */}
            {handoffStage === "confirmed" && handoffReceipt && (
              <div className="rounded-2xl border border-olive/40 bg-olive/10 p-5 text-aegean">
                <div className="flex items-center gap-2 text-olive">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  <h3 className="font-serif text-xl font-semibold text-aegean">
                    {t.concierge.handoffSuccessTitle}
                  </h3>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-aegean/85">
                  {t.concierge.handoffSuccessBody}
                </p>
                <div className="mt-3 rounded-xl bg-white px-3.5 py-2.5 text-xs">
                  <p>
                    <span className="font-semibold">
                      {t.concierge.handoffReferenceLabel}:
                    </span>{" "}
                    {handoffReceipt.referenceId}
                  </p>
                  <p className="mt-1 text-[11px] text-ink-muted">
                    {t.concierge.handoffModeNote}: {handoffReceipt.message}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Composer Bar */}
          <form
            onSubmit={handleSend}
            className="border-t border-stone bg-white p-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:rounded-b-3xl sm:pb-3.5"
          >
            <div className="flex items-end gap-2">
              <textarea
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend(e);
                  }
                }}
                placeholder={t.concierge.inputPlaceholder}
                className="auto-grow-composer flex-1 resize-none rounded-2xl border border-stone bg-travertine px-3.5 py-2.5 text-xs text-aegean outline-none focus:border-aegean sm:text-sm"
              />
              <button
                type="submit"
                disabled={isBusy || !input.trim()}
                aria-label={t.concierge.sendLabel}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-aegean text-travertine transition hover:bg-aegean-deep disabled:opacity-45 cursor-pointer"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        </aside>
      )}
    </>
  );
}

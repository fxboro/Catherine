"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Film, Heart, Paperclip, Trash2, X } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";

interface RsvpModalProps {
  open: boolean;
  onClose: () => void;
}

export function RsvpModal({ open, onClose }: RsvpModalProps) {
  const { locale, t } = useLanguage();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [attending, setAttending] = useState<"yes" | "no">("yes");
  const [partySize, setPartySize] = useState(2);
  const [dietary, setDietary] = useState("");
  const [shuttle, setShuttle] = useState<"none" | "syntagma" | "riviera">("none");
  const [shuttleSeats, setShuttleSeats] = useState(2);
  const [memory, setMemory] = useState("");
  const [tributeFile, setTributeFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const toggleDietaryChip = (chip: string) => {
    const parts = dietary
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.includes(chip)) {
      setDietary(parts.filter((p) => p !== chip).join(", "));
    } else {
      setDietary([...parts, chip].join(", "));
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setErrorMsg(null);

    if (!fullName.trim() || !email.trim()) {
      setErrorMsg(t.rsvpModal.validationRequired);
      return;
    }
    if (!email.includes("@")) {
      setErrorMsg(t.rsvpModal.validationEmail);
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("fullName", fullName.trim());
      formData.append("email", email.trim());
      formData.append("attending", attending);
      formData.append("partySize", String(partySize));
      formData.append("dietary", dietary.trim());
      formData.append("shuttle", shuttle);
      formData.append("shuttleSeats", String(shuttle === "none" ? 0 : shuttleSeats));
      formData.append("memory", memory.trim());
      formData.append("locale", locale);
      if (tributeFile) {
        formData.append("tributeFile", tributeFile);
      }

      const res = await fetch("/api/rsvp", {
        method: "POST",
        body: formData,
      });
      const json = (await res.json()) as {
        success?: boolean;
        referenceId?: string;
        error?: string;
      };
      if (!res.ok || !json.success) {
        throw new Error(json.error || t.rsvpModal.errorMessage);
      }
      setReferenceId(json.referenceId ?? "RSVP-2027-OK");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.rsvpModal.errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setReferenceId(null);
    setErrorMsg(null);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rsvp-modal-title"
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-aegean/65 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) resetAndClose();
      }}
    >
      <div className="modal-scroll-area relative max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-stone bg-travertine p-5 shadow-2xl sm:p-9">
        <button
          type="button"
          onClick={resetAndClose}
          aria-label={t.rsvpModal.closeLabel}
          className="absolute right-5 top-5 rounded-full border border-stone bg-white p-2 text-aegean transition hover:border-aegean cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {referenceId ? (
          <div className="py-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-olive/15 text-olive">
              <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            </div>
            <h2
              id="rsvp-modal-title"
              className="mt-5 font-serif text-3xl font-medium text-aegean"
            >
              {t.rsvpModal.successTitle}
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-muted">
              {t.rsvpModal.successMessage}
            </p>
            <div className="mt-6 inline-block rounded-2xl border border-stone bg-linen px-6 py-3">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-olive">
                {t.rsvpModal.successReferenceLabel}
              </span>
              <span className="mt-1 block font-serif text-2xl font-semibold text-aegean">
                {referenceId}
              </span>
            </div>
            <div className="mt-8">
              <button
                type="button"
                onClick={resetAndClose}
                className="rounded-full bg-aegean px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-travertine transition hover:bg-aegean-deep cursor-pointer"
              >
                {t.rsvpModal.successClose}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-olive">
                {t.rsvpModal.eyebrow}
              </p>
              <h2
                id="rsvp-modal-title"
                className="mt-1 font-serif text-3xl font-medium text-aegean sm:text-4xl"
              >
                {t.rsvpModal.title}
              </h2>
              <p className="mt-2 text-sm text-ink-muted">{t.rsvpModal.subtitle}</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-aegean">
                  {t.rsvpModal.fullNameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={t.rsvpModal.fullNamePlaceholder}
                  className="w-full rounded-xl border border-stone bg-white px-3.5 py-2.5 text-sm text-aegean outline-none focus:border-aegean"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-aegean">
                  {t.rsvpModal.emailLabel}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.rsvpModal.emailPlaceholder}
                  className="w-full rounded-xl border border-stone bg-white px-3.5 py-2.5 text-sm text-aegean outline-none focus:border-aegean"
                />
              </div>
            </div>

            {/* Attendance Toggle */}
            <div>
              <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-aegean">
                {t.rsvpModal.attendanceLabel}
              </span>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setAttending("yes")}
                  aria-pressed={attending === "yes"}
                  className={`rounded-xl border px-4 py-3 text-left text-xs font-medium transition cursor-pointer ${
                    attending === "yes"
                      ? "border-aegean bg-aegean text-travertine"
                      : "border-stone bg-white text-aegean hover:border-champagne"
                  }`}
                >
                  {t.rsvpModal.attendingYes}
                </button>
                <button
                  type="button"
                  onClick={() => setAttending("no")}
                  aria-pressed={attending === "no"}
                  className={`rounded-xl border px-4 py-3 text-left text-xs font-medium transition cursor-pointer ${
                    attending === "no"
                      ? "border-aegean bg-aegean text-travertine"
                      : "border-stone bg-white text-aegean hover:border-champagne"
                  }`}
                >
                  {t.rsvpModal.attendingNo}
                </button>
              </div>
            </div>

            {attending === "yes" && (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-aegean">
                      {t.rsvpModal.partySizeLabel}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={partySize}
                      onChange={(e) => setPartySize(Number(e.target.value))}
                      className="w-full rounded-xl border border-stone bg-white px-3.5 py-2.5 text-sm text-aegean outline-none focus:border-aegean"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-aegean">
                      {t.rsvpModal.shuttleLabel}
                    </label>
                    <select
                      value={shuttle}
                      onChange={(e) =>
                        setShuttle(e.target.value as "none" | "syntagma" | "riviera")
                      }
                      className="w-full rounded-xl border border-stone bg-white px-3.5 py-2.5 text-sm text-aegean outline-none focus:border-aegean"
                    >
                      <option value="none">{t.rsvpModal.shuttleOptions.none}</option>
                      <option value="syntagma">
                        {t.rsvpModal.shuttleOptions.syntagma}
                      </option>
                      <option value="riviera">
                        {t.rsvpModal.shuttleOptions.riviera}
                      </option>
                    </select>
                  </div>
                </div>

                {shuttle !== "none" && (
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-aegean">
                      {t.rsvpModal.shuttleSeatsLabel}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={shuttleSeats}
                      onChange={(e) => setShuttleSeats(Number(e.target.value))}
                      className="w-32 rounded-xl border border-stone bg-white px-3.5 py-2 text-sm text-aegean outline-none focus:border-aegean"
                    />
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-aegean">
                    {t.rsvpModal.dietaryLabel}
                  </label>
                  <div className="mb-2 flex flex-wrap gap-1.5">
                    {t.rsvpModal.dietaryChips.map((chip) => {
                      const active = dietary
                        .split(",")
                        .map((s) => s.trim())
                        .includes(chip);
                      return (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => toggleDietaryChip(chip)}
                          className={`rounded-full border px-3 py-1 text-xs transition cursor-pointer ${
                            active
                              ? "border-olive bg-olive text-travertine"
                              : "border-stone bg-white text-ink-muted hover:border-olive"
                          }`}
                        >
                          {chip}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    type="text"
                    value={dietary}
                    onChange={(e) => setDietary(e.target.value)}
                    placeholder={t.rsvpModal.dietaryPlaceholder}
                    className="w-full rounded-xl border border-stone bg-white px-3.5 py-2.5 text-sm text-aegean outline-none focus:border-aegean"
                  />
                </div>
              </>
            )}

            {/* Secret Tribute Contribution */}
            <div className="rounded-2xl border border-stone bg-linen p-5">
              <div className="flex items-center gap-2 text-aegean">
                <Heart className="h-4 w-4 text-champagne" aria-hidden="true" />
                <h3 className="font-serif text-xl font-medium">
                  {t.rsvpModal.tributeSectionTitle}
                </h3>
              </div>
              <p className="mt-1 text-xs text-ink-muted">
                {t.rsvpModal.tributeSectionHint}
              </p>

              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-aegean">
                  {t.rsvpModal.memoryLabel}
                </label>
                <textarea
                  value={memory}
                  onChange={(e) => setMemory(e.target.value)}
                  placeholder={t.rsvpModal.memoryPlaceholder}
                  className="auto-grow-textarea w-full rounded-xl border border-stone bg-white px-3.5 py-2.5 text-sm text-aegean outline-none focus:border-aegean"
                />
              </div>

              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-aegean">
                  {t.rsvpModal.uploadLabel}
                </label>
                <p className="mb-2.5 text-xs text-ink-muted">
                  {t.rsvpModal.uploadHint}
                </p>

                {tributeFile ? (
                  <div className="flex items-center justify-between rounded-xl border border-olive/40 bg-white px-4 py-2.5 text-xs">
                    <span className="flex items-center gap-2 truncate font-medium text-aegean">
                      <Film className="h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
                      {t.rsvpModal.uploadSelected} {tributeFile.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => setTributeFile(null)}
                      aria-label={t.rsvpModal.uploadRemove}
                      className="ml-3 inline-flex items-center gap-1 text-ink-muted hover:text-aegean cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-champagne/70 bg-white px-4 py-2.5 text-xs font-semibold text-aegean transition hover:bg-travertine">
                    <Paperclip className="h-4 w-4 text-champagne" aria-hidden="true" />
                    <span>{t.rsvpModal.uploadButton}</span>
                    <input
                      type="file"
                      accept="video/mp4,video/quicktime,video/webm,image/jpeg,image/png"
                      onChange={(e) => setTributeFile(e.target.files?.[0] ?? null)}
                      className="sr-only"
                    />
                  </label>
                )}
              </div>
            </div>

            {errorMsg && (
              <p
                role="alert"
                className="rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-800"
              >
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-aegean px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-travertine transition hover:bg-aegean-deep disabled:opacity-60 cursor-pointer"
            >
              {submitting ? t.rsvpModal.submittingButton : t.rsvpModal.submitButton}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

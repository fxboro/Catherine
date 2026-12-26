import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import nodemailer from "nodemailer";
import { Resend } from "resend";
import {
  saveBookingRecord,
  saveCallbackRecord,
  type RsvpRecord,
} from "./rsvp-storage";

export interface BookingHandoffPayload {
  guestLegalNames: string;
  guestEmail: string;
  guestPhone: string;
  locale: "en" | "de" | "fr";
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
}

export interface BookingHandoffResult {
  success: boolean;
  referenceId: string;
  deliveryMode: "resend" | "smtp" | "vault_only";
  recipientEmail: string;
  sentFrom?: string;
  dossierPath?: string;
  emailError?: string;
  dispatchedAt: string;
  message: string;
}

const CONSUMER_EMAIL_DOMAINS = [
  "gmail.com",
  "googlemail.com",
  "yahoo.",
  "hotmail.",
  "outlook.",
  "live.",
  "icloud.com",
  "gmx.",
  "web.de",
];

let cachedVerifiedSender: { value: string | null; expiresAt: number } | null =
  null;

function extractEmailDomain(fromHeader: string): string {
  const angleMatch = /<([^>]+)>/.exec(fromHeader);
  const addr = (angleMatch ? angleMatch[1] : fromHeader).trim().toLowerCase();
  const atIdx = addr.lastIndexOf("@");
  return atIdx >= 0 ? addr.slice(atIdx + 1) : "";
}

function isUnverifiableConsumerEmail(fromHeader: string): boolean {
  const domain = extractEmailDomain(fromHeader);
  if (!domain) return true;
  return CONSUMER_EMAIL_DOMAINS.some(
    (d) => domain === d || domain.startsWith(d)
  );
}

async function resolveVerifiedResendSender(
  resend: Resend
): Promise<string | null> {
  if (cachedVerifiedSender && Date.now() < cachedVerifiedSender.expiresAt) {
    return cachedVerifiedSender.value;
  }

  try {
    const { data, error } = await resend.domains.list();
    if (error || !data?.data) {
      return null;
    }

    const eventDomain = data.data.find(
      (d) =>
        d.name.toLowerCase() === "mamacatho.party" &&
        d.status === "verified" &&
        d.capabilities?.sending !== "disabled"
    );
    if (!eventDomain) {
      cachedVerifiedSender = {
        value: null,
        expiresAt: Date.now() + 2 * 60 * 1000,
      };
      return null;
    }

    const sender = `Tresor Concierge <tresor@${eventDomain.name}>`;
    cachedVerifiedSender = {
      value: sender,
      expiresAt: Date.now() + 10 * 60 * 1000,
    };
    return sender;
  } catch (err) {
    console.warn("[email-handoff] Could not list Resend domains:", err);
    return null;
  }
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function buildDossierHtml(
  referenceId: string,
  payload: BookingHandoffPayload
): string {
  const { selectedOption } = payload;
  const childrenText =
    payload.childrenAges && payload.childrenAges.length > 0
      ? `, ${payload.childrenAges.length} Child(ren) (ages: ${payload.childrenAges.join(", ")})`
      : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>VIP Booking Dossier ${escapeHtml(referenceId)}</title>
</head>
<body style="margin:0;padding:24px;background:#FAF8F5;font-family:'Helvetica Neue',Arial,sans-serif;color:#14283C;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;margin:0 auto;background:#FFFFFF;border:1px solid #E6DFD3;border-radius:12px;overflow:hidden;">
    <tr>
      <td style="background:#14283C;padding:28px 32px;color:#FAF8F5;">
        <p style="margin:0 0 6px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#C5A059;">
          Orion Estate • Catherine's Surprise Celebration (26.03.2027)
        </p>
        <h1 style="margin:0;font-size:24px;font-weight:500;font-family:Georgia,serif;">
          RateHawk VIP Booking Request — ${escapeHtml(referenceId)}
        </h1>
      </td>
    </tr>
    <tr>
      <td style="padding:28px 32px;">
        <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#4A5D4E;">
          A guest has locked in an agent-rate option via the concierge portal. Please open the RateHawk deep-link below to finalize reservation &amp; manual payment.
        </p>

        <h2 style="margin:0 0 10px;font-size:13px;letter-spacing:1.5px;text-transform:uppercase;color:#C5A059;">
          1. Guest &amp; Passport Details
        </h2>
        <table width="100%" cellspacing="0" cellpadding="8" style="background:#FAF8F5;border:1px solid #E6DFD3;border-radius:8px;margin-bottom:22px;font-size:14px;">
          <tr><td><strong>Legal Name(s):</strong></td><td>${escapeHtml(payload.guestLegalNames)}</td></tr>
          <tr><td><strong>Email:</strong></td><td>${escapeHtml(payload.guestEmail)}</td></tr>
          <tr><td><strong>Phone / WhatsApp:</strong></td><td>${escapeHtml(payload.guestPhone)}</td></tr>
          <tr><td><strong>Preferred Language:</strong></td><td>${escapeHtml(payload.locale.toUpperCase())}</td></tr>
          <tr><td><strong>Travel Dates:</strong></td><td>${escapeHtml(payload.checkIn)} → ${escapeHtml(payload.checkOut)}</td></tr>
          <tr><td><strong>Party &amp; Rooms:</strong></td><td>${payload.adults} Adult(s)${escapeHtml(childrenText)} • ${payload.rooms} Room(s)</td></tr>
          ${
            payload.departureAirport
              ? `<tr><td><strong>Departure Airport:</strong></td><td>${escapeHtml(payload.departureAirport)}</td></tr>`
              : ""
          }
          ${
            payload.specialNotes
              ? `<tr><td><strong>Guest Notes:</strong></td><td>${escapeHtml(payload.specialNotes)}</td></tr>`
              : ""
          }
        </table>

        <h2 style="margin:0 0 10px;font-size:13px;letter-spacing:1.5px;text-transform:uppercase;color:#C5A059;">
          2. Selected RateHawk Itinerary &amp; Price Comparison
        </h2>
        <table width="100%" cellspacing="0" cellpadding="8" style="background:#FAF8F5;border:1px solid #E6DFD3;border-radius:8px;margin-bottom:24px;font-size:14px;">
          <tr><td><strong>Property / Carrier:</strong></td><td>${escapeHtml(selectedOption.title)}</td></tr>
          <tr><td><strong>Area / Context:</strong></td><td>${escapeHtml(selectedOption.subtitle)}</td></tr>
          <tr><td><strong>Room / Fare Type:</strong></td><td>${escapeHtml(selectedOption.roomOrFareType)}</td></tr>
          <tr><td><strong>Board / Baggage:</strong></td><td>${escapeHtml(selectedOption.boardBasis)}</td></tr>
          <tr><td><strong>Orion Estate Access:</strong></td><td>${escapeHtml(selectedOption.distanceToOrion)}</td></tr>
          <tr><td><strong>Cancellation Policy:</strong></td><td>${escapeHtml(selectedOption.cancellationDeadline)}</td></tr>
          <tr><td><strong>RateHawk B2B Net Rate:</strong></td><td style="font-size:17px;font-weight:700;color:#14283C;">€${selectedOption.ratehawkNetEur}</td></tr>
          <tr><td><strong>Booking.com Public Price:</strong></td><td style="text-decoration:line-through;color:#6E7681;">€${selectedOption.bookingComPriceEur}</td></tr>
          <tr><td><strong>Guest Savings:</strong></td><td style="font-weight:700;color:#4A5D4E;">Save €${selectedOption.savingsEur} (${selectedOption.savingsPercent}%)</td></tr>
        </table>

        <div style="text-align:center;margin:28px 0 12px;">
          <a href="${escapeHtml(selectedOption.portalDeepLink)}" style="display:inline-block;background:#14283C;color:#FAF8F5;text-decoration:none;padding:14px 28px;border-radius:999px;font-size:14px;font-weight:600;letter-spacing:0.5px;">
            Open Exact Item in RateHawk Portal →
          </a>
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function deliverHtmlToOrganizer(params: {
  referenceId: string;
  subject: string;
  html: string;
  replyTo?: string;
}): Promise<BookingHandoffResult> {
  const rawRecipients =
    process.env.ORGANIZER_BOOKING_EMAIL?.trim() ||
    "organizers@orion-celebration-2027.local";
  const recipientEmails = rawRecipients
    .split(",")
    .map((addr) => addr.trim())
    .filter(Boolean);
  const recipientEmail = recipientEmails.join(", ");
  const dispatchedAt = new Date().toISOString();
  let lastEmailError: string | undefined;

  // 1. Primary: Resend API (strictly uses configured sender, verified mamacatho.party, or onboarding@resend.dev)
  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    const resend = new Resend(resendKey);
    const configuredFrom = process.env.RESEND_FROM_EMAIL?.trim() ?? "";

    let activeFrom: string;
    let usedAutoVerified = false;
    if (configuredFrom && !isUnverifiableConsumerEmail(configuredFrom)) {
      activeFrom = configuredFrom;
    } else {
      const verifiedSender = await resolveVerifiedResendSender(resend);
      if (verifiedSender) {
        activeFrom = verifiedSender;
        usedAutoVerified = true;
      } else {
        activeFrom = "Tresor Concierge <onboarding@resend.dev>";
      }
    }

    let sendRes = await resend.emails.send({
      from: activeFrom,
      to: recipientEmails,
      ...(params.replyTo ? { replyTo: params.replyTo } : {}),
      subject: params.subject,
      html: params.html,
    });

    if (sendRes.error && !usedAutoVerified) {
      const verifiedSender = await resolveVerifiedResendSender(resend);
      if (verifiedSender && verifiedSender !== activeFrom) {
        console.warn(
          `[email-handoff] Resend failed with "${activeFrom}" (${sendRes.error.message}); retrying with verified sender "${verifiedSender}".`
        );
        activeFrom = verifiedSender;
        sendRes = await resend.emails.send({
          from: activeFrom,
          to: recipientEmails,
          ...(params.replyTo ? { replyTo: params.replyTo } : {}),
          subject: params.subject,
          html: params.html,
        });
      }
    }

    if (!sendRes.error) {
      return {
        success: true,
        referenceId: params.referenceId,
        deliveryMode: "resend",
        recipientEmail,
        sentFrom: activeFrom,
        dispatchedAt,
        message: "Sent directly to our organizing team.",
      };
    }

    lastEmailError = sendRes.error.message;
    console.error(
      `[email-handoff] Resend failed (${activeFrom} -> ${recipientEmail}): ${sendRes.error.message}`
    );
  }

  // 2. Secondary: Nodemailer SMTP
  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (smtpHost && smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: { user: smtpUser, pass: smtpPass },
      });

      await transporter.sendMail({
        from: `"Tresor Concierge" <${smtpUser}>`,
        to: recipientEmail,
        ...(params.replyTo ? { replyTo: params.replyTo } : {}),
        subject: params.subject,
        html: params.html,
      });

      return {
        success: true,
        referenceId: params.referenceId,
        deliveryMode: "smtp",
        recipientEmail,
        sentFrom: smtpUser,
        dispatchedAt,
        message: "Sent directly to our organizing team.",
      };
    } catch (smtpErr) {
      lastEmailError =
        smtpErr instanceof Error ? smtpErr.message : String(smtpErr);
      console.error("[email-handoff] SMTP failed:", lastEmailError);
    }
  }

  // 3. Vault-Only Fallback (record is persisted to Netlify Blobs /admin vault)
  let dossierPath: string | undefined;
  if (process.env.NODE_ENV !== "production") {
    try {
      const dossiersDir = path.join(process.cwd(), ".local-dossiers");
      await fs.mkdir(dossiersDir, { recursive: true });
      await fs.writeFile(
        path.join(dossiersDir, `${params.referenceId}.html`),
        params.html,
        "utf8"
      );
      dossierPath = `.local-dossiers/${params.referenceId}.html`;
    } catch {
      const tmpDir = path.join(os.tmpdir(), "orion-local-dossiers");
      await fs.mkdir(tmpDir, { recursive: true });
      await fs.writeFile(
        path.join(tmpDir, `${params.referenceId}.html`),
        params.html,
        "utf8"
      );
      dossierPath = path.join(tmpDir, `${params.referenceId}.html`);
    }
  }

  return {
    success: true,
    referenceId: params.referenceId,
    deliveryMode: "vault_only",
    recipientEmail,
    ...(dossierPath ? { dossierPath } : {}),
    emailError:
      lastEmailError ||
      "No email provider configured (set RESEND_API_KEY in Netlify environment variables).",
    dispatchedAt,
    message: "Saved securely in our organizing team's concierge vault.",
  };
}

/**
 * Dispatches a formatted HTML booking dossier to `ORGANIZER_BOOKING_EMAIL`
 * and always persists the request to the Netlify Blobs organizer vault (`/admin`).
 */
export async function dispatchBookingRequestEmail(
  payload: BookingHandoffPayload
): Promise<BookingHandoffResult> {
  const referenceId = `ORION-2027-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;
  const subject = `[${referenceId}] VIP Booking Request: ${payload.guestLegalNames} — ${payload.selectedOption.title}`;
  const html = buildDossierHtml(referenceId, payload);

  const delivery = await deliverHtmlToOrganizer({
    referenceId,
    subject,
    html,
    replyTo: payload.guestEmail,
  });

  try {
    await saveBookingRecord({
      referenceId,
      submittedAt: delivery.dispatchedAt,
      locale: payload.locale,
      guestLegalNames: payload.guestLegalNames,
      guestEmail: payload.guestEmail,
      guestPhone: payload.guestPhone,
      checkIn: payload.checkIn,
      checkOut: payload.checkOut,
      adults: payload.adults,
      childrenAges: payload.childrenAges,
      rooms: payload.rooms,
      departureAirport: payload.departureAirport,
      specialNotes: payload.specialNotes,
      selectedOption: payload.selectedOption,
      deliveryMode: delivery.deliveryMode,
      recipientEmail: delivery.recipientEmail,
      emailError: delivery.emailError,
    });
  } catch (storeErr) {
    console.error("[email-handoff] Failed to persist booking record:", storeErr);
  }

  return delivery;
}

export interface FollowUpCallbackPayload {
  guestName?: string;
  guestPhone: string;
  questionOrTopic: string;
  notes?: string;
  locale: "en" | "de" | "fr";
}

export interface FollowUpCallbackResult extends BookingHandoffResult {
  guestPhone: string;
  questionOrTopic: string;
}

/**
 * Sends a callback follow-up request to `ORGANIZER_BOOKING_EMAIL` whenever Tresor
 * needs to verify or source information not covered on the website.
 */
export async function dispatchFollowUpCallbackEmail(
  payload: FollowUpCallbackPayload
): Promise<FollowUpCallbackResult> {
  const referenceId = `CB-2027-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;
  const guestLabel = payload.guestName?.trim() || "Guest";
  const subject = `[${referenceId}] Tresor Follow-Up Call Requested: ${guestLabel} (${payload.guestPhone})`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><title>Follow-Up Request ${escapeHtml(referenceId)}</title></head>
<body style="margin:0;padding:24px;background:#FAF8F5;font-family:'Helvetica Neue',Arial,sans-serif;color:#14283C;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#FFFFFF;border:1px solid #E6DFD3;border-radius:12px;overflow:hidden;">
    <tr>
      <td style="background:#14283C;padding:24px 28px;color:#FAF8F5;">
        <p style="margin:0 0 6px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#C5A059;">
          Tresor Concierge • Guest Follow-Up Call Request
        </p>
        <h1 style="margin:0;font-size:22px;font-weight:500;font-family:Georgia,serif;">
          Callback Requested — ${escapeHtml(referenceId)}
        </h1>
      </td>
    </tr>
    <tr>
      <td style="padding:24px 28px;font-size:14px;line-height:1.6;">
        <p style="margin:0 0 16px;color:#4A5D4E;">
          A guest asked a question that needs confirmation or further sourcing outside the portal details. Please call or WhatsApp them back:
        </p>
        <table width="100%" cellspacing="0" cellpadding="8" style="background:#FAF8F5;border:1px solid #E6DFD3;border-radius:8px;font-size:14px;">
          <tr><td><strong>Guest Name:</strong></td><td>${escapeHtml(guestLabel)}</td></tr>
          <tr><td><strong>Phone / WhatsApp:</strong></td><td style="font-weight:700;color:#14283C;">${escapeHtml(payload.guestPhone)}</td></tr>
          <tr><td><strong>Language:</strong></td><td>${escapeHtml(payload.locale.toUpperCase())}</td></tr>
          <tr><td><strong>Question to Confirm:</strong></td><td>${escapeHtml(payload.questionOrTopic)}</td></tr>
          ${
            payload.notes
              ? `<tr><td><strong>Additional Notes:</strong></td><td>${escapeHtml(payload.notes)}</td></tr>`
              : ""
          }
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const delivery = await deliverHtmlToOrganizer({
    referenceId,
    subject,
    html,
  });

  try {
    await saveCallbackRecord({
      referenceId,
      submittedAt: delivery.dispatchedAt,
      locale: payload.locale,
      guestName: guestLabel,
      guestPhone: payload.guestPhone,
      questionOrTopic: payload.questionOrTopic,
      notes: payload.notes,
      deliveryMode: delivery.deliveryMode,
      recipientEmail: delivery.recipientEmail,
      emailError: delivery.emailError,
    });
  } catch (storeErr) {
    console.error("[email-handoff] Failed to persist callback record:", storeErr);
  }

  return {
    ...delivery,
    guestPhone: payload.guestPhone,
    questionOrTopic: payload.questionOrTopic,
  };
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Sends a formatted RSVP & secret tribute notification email to `ORGANIZER_BOOKING_EMAIL`
 * with a direct link to the `/admin` dashboard (works seamlessly on custom Netlify domains).
 */
export async function dispatchRsvpNotificationEmail(
  record: RsvpRecord,
  siteOrigin: string
): Promise<BookingHandoffResult> {
  const adminUrl = `${siteOrigin.replace(/\/$/, "")}/admin`;
  const attendanceLabel = record.attending
    ? `Joyfully Attending (${record.partySize} guest${record.partySize === 1 ? "" : "s"})`
    : "Regretfully Unable to Attend (Tribute Only)";

  const shuttleLabel =
    record.shuttle === "syntagma"
      ? `Central Athens Shuttle (Syntagma) — ${record.shuttleSeats} seat(s)`
      : record.shuttle === "riviera"
        ? `Athens Riviera Shuttle (Vouliagmeni/Glyfada) — ${record.shuttleSeats} seat(s)`
        : "Own Transport / Parking";

  const mediaRows =
    record.media.length > 0
      ? record.media
          .map(
            (m) =>
              `<li style="margin:4px 0;"><strong>${escapeHtml(m.originalName)}</strong> — ${escapeHtml(m.contentType)} (${formatBytes(m.sizeBytes)})</li>`
          )
          .join("")
      : `<li style="margin:4px 0;color:#6E7681;">No photos or videos attached.</li>`;

  const subject = `[${record.referenceId}] RSVP ${record.attending ? "YES" : "NO"}: ${record.fullName}${record.media.length > 0 ? ` (+${record.media.length} media)` : ""}`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>RSVP ${escapeHtml(record.referenceId)}</title>
</head>
<body style="margin:0;padding:24px;background:#FAF8F5;font-family:'Helvetica Neue',Arial,sans-serif;color:#14283C;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:640px;margin:0 auto;background:#FFFFFF;border:1px solid #E6DFD3;border-radius:12px;overflow:hidden;">
    <tr>
      <td style="background:#14283C;padding:28px 32px;color:#FAF8F5;">
        <p style="margin:0 0 6px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#C5A059;">
          Mama Catherine's Surprise Celebration • March 26, 2027
        </p>
        <h1 style="margin:0;font-size:24px;font-weight:500;font-family:Georgia,serif;">
          New Confidential RSVP — ${escapeHtml(record.referenceId)}
        </h1>
      </td>
    </tr>
    <tr>
      <td style="padding:28px 32px;">
        <h2 style="margin:0 0 10px;font-size:13px;letter-spacing:1.5px;text-transform:uppercase;color:#C5A059;">
          Guest Details
        </h2>
        <table width="100%" cellspacing="0" cellpadding="8" style="background:#FAF8F5;border:1px solid #E6DFD3;border-radius:8px;margin-bottom:22px;font-size:14px;">
          <tr><td><strong>Name(s):</strong></td><td>${escapeHtml(record.fullName)}</td></tr>
          <tr><td><strong>Email:</strong></td><td>${escapeHtml(record.email)}</td></tr>
          <tr><td><strong>Language:</strong></td><td>${escapeHtml(record.locale.toUpperCase())}</td></tr>
          <tr><td><strong>Attendance:</strong></td><td style="font-weight:600;color:${record.attending ? "#4A5D4E" : "#6E7681"};">${escapeHtml(attendanceLabel)}</td></tr>
          ${
            record.attending
              ? `<tr><td><strong>Shuttle:</strong></td><td>${escapeHtml(shuttleLabel)}</td></tr>
                 <tr><td><strong>Dietary Notes:</strong></td><td>${escapeHtml(record.dietary || "None specified")}</td></tr>`
              : ""
          }
        </table>

        <h2 style="margin:0 0 10px;font-size:13px;letter-spacing:1.5px;text-transform:uppercase;color:#C5A059;">
          Secret Tribute Memory
        </h2>
        <div style="background:#FAF8F5;border:1px solid #E6DFD3;border-left:3px solid #C5A059;border-radius:8px;padding:14px 16px;margin-bottom:22px;font-size:14px;line-height:1.6;color:#14283C;">
          ${
            record.memory
              ? escapeHtml(record.memory).replaceAll("\n", "<br />")
              : `<span style="color:#6E7681;">No written memory provided.</span>`
          }
        </div>

        <h2 style="margin:0 0 10px;font-size:13px;letter-spacing:1.5px;text-transform:uppercase;color:#C5A059;">
          Attached Photos &amp; Videos (${record.media.length})
        </h2>
        <ul style="margin:0 0 24px;padding-left:20px;font-size:14px;line-height:1.6;">
          ${mediaRows}
        </ul>

        <div style="text-align:center;margin:26px 0 8px;">
          <a href="${escapeHtml(adminUrl)}" style="display:inline-block;background:#14283C;color:#FAF8F5;text-decoration:none;padding:14px 28px;border-radius:999px;font-size:14px;font-weight:600;letter-spacing:0.5px;">
            Open Organizer Dashboard (/admin) →
          </a>
        </div>
        <p style="margin:12px 0 0;font-size:12px;text-align:center;color:#6E7681;">
          Preview and download guest photos &amp; videos securely inside the dashboard.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return deliverHtmlToOrganizer({
    referenceId: record.referenceId,
    subject,
    html,
    replyTo: record.email,
  });
}

import fs from "node:fs/promises";
import path from "node:path";
import nodemailer from "nodemailer";
import { Resend } from "resend";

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
  deliveryMode: "resend" | "smtp" | "local_dossier";
  recipientEmail: string;
  dossierPath?: string;
  dispatchedAt: string;
  message: string;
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
  const recipientEmail =
    process.env.ORGANIZER_BOOKING_EMAIL?.trim() ||
    "organizers@orion-celebration-2027.local";
  const dispatchedAt = new Date().toISOString();

  // 1. Primary: Resend API
  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    const resend = new Resend(resendKey);
    const from =
      process.env.RESEND_FROM_EMAIL?.trim() ||
      "Orion Concierge <onboarding@resend.dev>";

    const { error } = await resend.emails.send({
      from,
      to: [recipientEmail],
      ...(params.replyTo ? { replyTo: params.replyTo } : {}),
      subject: params.subject,
      html: params.html,
    });

    if (!error) {
      return {
        success: true,
        referenceId: params.referenceId,
        deliveryMode: "resend",
        recipientEmail,
        dispatchedAt,
        message: `Dispatched via Resend to ${recipientEmail}`,
      };
    }

    console.warn(
      `[email-handoff] Resend skipped (${error.message}); falling back to local dossier.`
    );
  }

  // 2. Secondary: Nodemailer SMTP
  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (smtpHost && smtpUser && smtpPass) {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user: smtpUser, pass: smtpPass },
    });

    await transporter.sendMail({
      from: `"Orion Travel Concierge" <${smtpUser}>`,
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
      dispatchedAt,
      message: `Dispatched via SMTP to ${recipientEmail}`,
    };
  }

  // 3. Development Preview Fallback: Write HTML Dossier locally for inspection
  const dossiersDir = path.join(process.cwd(), ".local-dossiers");
  await fs.mkdir(dossiersDir, { recursive: true });
  const dossierFile = path.join(dossiersDir, `${params.referenceId}.html`);
  await fs.writeFile(dossierFile, params.html, "utf8");

  return {
    success: true,
    referenceId: params.referenceId,
    deliveryMode: "local_dossier",
    recipientEmail,
    dossierPath: `.local-dossiers/${params.referenceId}.html`,
    dispatchedAt,
    message: `Saved HTML dossier locally to .local-dossiers/${params.referenceId}.html (add RESEND_API_KEY or SMTP_* in .env.local to send live emails).`,
  };
}

/**
 * Dispatches a formatted HTML booking dossier to `ORGANIZER_BOOKING_EMAIL`
 * via Resend (primary), Nodemailer SMTP (secondary), or local `.local-dossiers/`
 * archival in unconfigured development environments.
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

  return deliverHtmlToOrganizer({
    referenceId,
    subject,
    html,
    replyTo: payload.guestEmail,
  });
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

  return {
    ...delivery,
    guestPhone: payload.guestPhone,
    questionOrTopic: payload.questionOrTopic,
  };
}

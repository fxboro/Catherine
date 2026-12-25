import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { dispatchRsvpNotificationEmail } from "@/lib/email-handoff";
import {
  CHUNK_SIZE_BYTES,
  MAX_FILES_PER_RSVP,
  MAX_FILE_BYTES,
  getMediaMeta,
  getStorageMode,
  isAllowedMedia,
  isValidFileId,
  saveMediaChunk,
  saveRsvpRecord,
  type RsvpRecord,
  type TributeMediaMeta,
} from "@/lib/rsvp-storage";

function resolveSiteOrigin(req: Request): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");

  const forwardedHost = req.headers.get("x-forwarded-host")?.trim();
  if (forwardedHost) {
    const proto = req.headers.get("x-forwarded-proto")?.trim() || "https";
    return `${proto}://${forwardedHost}`;
  }

  return new URL(req.url).origin;
}

function normalizeLocale(value: unknown): "en" | "de" | "fr" {
  const s = String(value ?? "en").toLowerCase();
  if (s === "de" || s === "fr") return s;
  return "en";
}

function normalizeShuttle(value: unknown): "none" | "syntagma" | "riviera" {
  const s = String(value ?? "none").toLowerCase();
  if (s === "syntagma" || s === "riviera") return s;
  return "none";
}

export async function POST(req: Request) {
  try {
    const contentType = req.headers.get("content-type") ?? "";
    let fullName = "";
    let email = "";
    let attending = true;
    let partySize = 1;
    let dietary = "";
    let shuttle: "none" | "syntagma" | "riviera" = "none";
    let shuttleSeats = 0;
    let memory = "";
    let locale: "en" | "de" | "fr" = "en";
    const media: TributeMediaMeta[] = [];

    if (contentType.includes("application/json")) {
      const body = (await req.json()) as Record<string, unknown>;
      fullName = String(body.fullName ?? "").trim();
      email = String(body.email ?? "").trim();
      attending = body.attending === true || String(body.attending) === "yes";
      partySize = Math.min(20, Math.max(1, Number(body.partySize ?? 1) || 1));
      dietary = String(body.dietary ?? "").trim();
      shuttle = normalizeShuttle(body.shuttle);
      shuttleSeats = Math.min(
        20,
        Math.max(0, Number(body.shuttleSeats ?? 0) || 0)
      );
      memory = String(body.memory ?? "").trim();
      locale = normalizeLocale(body.locale);

      const fileIds = Array.isArray(body.mediaFileIds)
        ? body.mediaFileIds
            .filter((v): v is string => typeof v === "string")
            .slice(0, MAX_FILES_PER_RSVP)
        : [];

      const uniqueIds = Array.from(new Set(fileIds));
      for (const fileId of uniqueIds) {
        if (!isValidFileId(fileId)) continue;
        const meta = await getMediaMeta(fileId);
        if (meta) {
          media.push(meta);
        }
      }
    } else {
      // Backward-compatible multipart/form-data path (small direct uploads)
      const formData = await req.formData();
      fullName = String(formData.get("fullName") ?? "").trim();
      email = String(formData.get("email") ?? "").trim();
      attending = String(formData.get("attending") ?? "yes") === "yes";
      partySize = Math.min(
        20,
        Math.max(1, Number(formData.get("partySize") ?? 1) || 1)
      );
      dietary = String(formData.get("dietary") ?? "").trim();
      shuttle = normalizeShuttle(formData.get("shuttle"));
      shuttleSeats = Math.min(
        20,
        Math.max(0, Number(formData.get("shuttleSeats") ?? 0) || 0)
      );
      memory = String(formData.get("memory") ?? "").trim();
      locale = normalizeLocale(formData.get("locale"));

      const rawFiles = [
        ...formData.getAll("tributeFiles"),
        ...formData.getAll("tributeFile"),
      ]
        .filter((f): f is File => f instanceof File && f.size > 0)
        .slice(0, MAX_FILES_PER_RSVP);

      for (const file of rawFiles) {
        if (file.size > MAX_FILE_BYTES) {
          return NextResponse.json(
            { error: "Uploaded tribute file exceeds 50 MB limit." },
            { status: 400 }
          );
        }
        if (!isAllowedMedia(file.type, file.name)) {
          return NextResponse.json(
            {
              error:
                "Unsupported file type. Please upload JPG, PNG, WebP, HEIC, MP4, MOV, or WebM.",
            },
            { status: 400 }
          );
        }

        const fileId = crypto.randomUUID();
        const fullBuffer = await file.arrayBuffer();
        const chunkCount = Math.max(
          1,
          Math.ceil(fullBuffer.byteLength / CHUNK_SIZE_BYTES)
        );
        for (let i = 0; i < chunkCount; i++) {
          const start = i * CHUNK_SIZE_BYTES;
          const end = Math.min(fullBuffer.byteLength, start + CHUNK_SIZE_BYTES);
          const slice = fullBuffer.slice(start, end);
          const savedMeta = await saveMediaChunk({
            fileId,
            chunkIndex: i,
            chunkCount,
            data: slice,
            originalName: file.name,
            contentType: file.type,
            sizeBytes: fullBuffer.byteLength,
          });
          if (savedMeta) media.push(savedMeta);
        }
      }
    }

    if (!fullName || !email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Valid guest name and email address are required." },
        { status: 400 }
      );
    }

    const referenceId = `RSVP-2027-${crypto
      .randomBytes(3)
      .toString("hex")
      .slice(0, 4)
      .toUpperCase()}`;

    const record: RsvpRecord = {
      referenceId,
      submittedAt: new Date().toISOString(),
      locale,
      fullName,
      email,
      attending,
      partySize: attending ? partySize : 0,
      dietary: attending ? dietary : "",
      shuttle: attending ? shuttle : "none",
      shuttleSeats: attending && shuttle !== "none" ? shuttleSeats : 0,
      memory,
      media,
    };

    await saveRsvpRecord(record);

    // Send organizer email notification via Resend/SMTP without failing the saved RSVP
    let emailDeliveryMode: string | undefined;
    try {
      const siteOrigin = resolveSiteOrigin(req);
      const delivery = await dispatchRsvpNotificationEmail(record, siteOrigin);
      emailDeliveryMode = delivery.deliveryMode;
      record.emailDeliveryMode = emailDeliveryMode;
      await saveRsvpRecord(record);
    } catch (emailError) {
      console.error("[/api/rsvp] Email notification error:", emailError);
    }

    return NextResponse.json({
      success: true,
      referenceId,
      storageMode: getStorageMode(),
      emailDeliveryMode,
      record,
    });
  } catch (error) {
    console.error("[/api/rsvp] Error:", error);
    return NextResponse.json(
      { error: "Unable to save RSVP submission." },
      { status: 500 }
    );
  }
}

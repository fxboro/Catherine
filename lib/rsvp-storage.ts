import fs from "node:fs/promises";
import path from "node:path";
import { getStore } from "@netlify/blobs";

export const MAX_FILE_BYTES = 50 * 1024 * 1024; // 50 MB per file
export const MAX_FILES_PER_RSVP = 5;
export const CHUNK_SIZE_BYTES = 3 * 1024 * 1024; // 3 MB per chunk (safe under Netlify's 6 MB function limit)

export const ALLOWED_MEDIA_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
  "video/mp4",
  "video/quicktime",
  "video/webm",
  "video/x-m4v",
]);

const ALLOWED_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".heic",
  ".heif",
  ".mp4",
  ".mov",
  ".webm",
  ".m4v",
]);

const STORE_NAME = "rsvp-tributes";
const LOCAL_STORE_DIR = path.join(process.cwd(), ".local-dossiers", "rsvp-store");

export interface TributeMediaMeta {
  fileId: string;
  originalName: string;
  contentType: string;
  sizeBytes: number;
  chunkCount: number;
  uploadedAt: string;
}

export interface RsvpRecord {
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
  media: TributeMediaMeta[];
  emailDeliveryMode?: string;
}

export interface BookingRequestRecord {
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

export interface CallbackRequestRecord {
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

export function isValidFileId(id: string): boolean {
  return /^[a-zA-Z0-9_-]{8,64}$/.test(id);
}

export function isValidReferenceId(id: string): boolean {
  return /^RSVP-2027-[A-Z0-9]{4,8}$/.test(id);
}

export function isValidBookingRef(id: string): boolean {
  return /^ORION-2027-[A-Z0-9]{4,8}$/.test(id);
}

export function isValidCallbackRef(id: string): boolean {
  return /^CB-2027-[A-Z0-9]{4,8}$/.test(id);
}

export function sanitizeFileName(name: string): string {
  const base = path.basename(name || "tribute-file");
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, "_").replace(/_+/g, "_");
  return cleaned.slice(0, 120) || "tribute-file";
}

export function isAllowedMedia(contentType: string, fileName: string): boolean {
  const normalizedType = contentType.trim().toLowerCase().split(";")[0];
  if (normalizedType && ALLOWED_MEDIA_TYPES.has(normalizedType)) {
    return true;
  }
  const ext = path.extname(fileName || "").toLowerCase();
  return ALLOWED_EXTENSIONS.has(ext);
}

export function inferContentType(contentType: string, fileName: string): string {
  const normalizedType = contentType.trim().toLowerCase().split(";")[0];
  if (normalizedType && ALLOWED_MEDIA_TYPES.has(normalizedType)) {
    return normalizedType === "image/jpg" ? "image/jpeg" : normalizedType;
  }
  const ext = path.extname(fileName || "").toLowerCase();
  switch (ext) {
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    case ".png":
      return "image/png";
    case ".webp":
      return "image/webp";
    case ".heic":
      return "image/heic";
    case ".heif":
      return "image/heif";
    case ".mp4":
      return "video/mp4";
    case ".mov":
      return "video/quicktime";
    case ".webm":
      return "video/webm";
    case ".m4v":
      return "video/x-m4v";
    default:
      return "application/octet-stream";
  }
}

function chunkKey(fileId: string, chunkIndex: number): string {
  return `media/${fileId}/chunk-${String(chunkIndex).padStart(4, "0")}`;
}

function mediaMetaKey(fileId: string): string {
  return `media/${fileId}/meta.json`;
}

function rsvpKey(referenceId: string): string {
  return `rsvps/${referenceId}.json`;
}

function bookingKey(referenceId: string): string {
  return `bookings/${referenceId}.json`;
}

function callbackKey(referenceId: string): string {
  return `callbacks/${referenceId}.json`;
}

function tryGetNetlifyStore() {
  try {
    const siteID = process.env.NETLIFY_SITE_ID?.trim();
    const token = process.env.NETLIFY_AUTH_TOKEN?.trim();
    if (siteID && token) {
      return getStore({
        name: STORE_NAME,
        consistency: "strong",
        siteID,
        token,
      });
    }
    return getStore({
      name: STORE_NAME,
      consistency: "strong",
    });
  } catch {
    return null;
  }
}

export function getStorageMode(): "netlify-blobs" | "local-fs" {
  return tryGetNetlifyStore() ? "netlify-blobs" : "local-fs";
}

function localPathForKey(key: string): string {
  return path.join(LOCAL_STORE_DIR, ...key.split("/"));
}

async function putText(key: string, value: string): Promise<void> {
  const store = tryGetNetlifyStore();
  if (store) {
    await store.set(key, value);
    return;
  }
  const target = localPathForKey(key);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, value, "utf8");
}

async function getText(key: string): Promise<string | null> {
  const store = tryGetNetlifyStore();
  if (store) {
    const value = await store.get(key, { type: "text" });
    return typeof value === "string" ? value : null;
  }
  try {
    return await fs.readFile(localPathForKey(key), "utf8");
  } catch {
    return null;
  }
}

async function putBinary(key: string, data: ArrayBuffer): Promise<void> {
  const store = tryGetNetlifyStore();
  if (store) {
    await store.set(key, data);
    return;
  }
  const target = localPathForKey(key);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, Buffer.from(data));
}

async function getBinary(key: string): Promise<Uint8Array | null> {
  const store = tryGetNetlifyStore();
  if (store) {
    const buf = await store.get(key, { type: "arrayBuffer" });
    if (!buf) return null;
    return new Uint8Array(buf);
  }
  try {
    const buf = await fs.readFile(localPathForKey(key));
    return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
  } catch {
    return null;
  }
}

async function deleteKey(key: string): Promise<void> {
  const store = tryGetNetlifyStore();
  if (store) {
    await store.delete(key);
    return;
  }
  try {
    await fs.unlink(localPathForKey(key));
  } catch {
    // Ignore missing local file
  }
}

async function listKeys(prefix: string): Promise<string[]> {
  const store = tryGetNetlifyStore();
  if (store) {
    const result = await store.list({ prefix });
    return result.blobs.map((b) => b.key);
  }
  const dir = localPathForKey(prefix.replace(/\/$/, ""));
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    return entries
      .filter((e) => e.isFile())
      .map((e) => `${prefix.replace(/\/?$/, "/")}${e.name}`);
  } catch {
    return [];
  }
}

export async function saveMediaChunk(params: {
  fileId: string;
  chunkIndex: number;
  chunkCount: number;
  data: ArrayBuffer;
  originalName: string;
  contentType: string;
  sizeBytes: number;
}): Promise<TributeMediaMeta | null> {
  await putBinary(chunkKey(params.fileId, params.chunkIndex), params.data);

  if (params.chunkIndex === params.chunkCount - 1) {
    const meta: TributeMediaMeta = {
      fileId: params.fileId,
      originalName: sanitizeFileName(params.originalName),
      contentType: inferContentType(params.contentType, params.originalName),
      sizeBytes: params.sizeBytes,
      chunkCount: params.chunkCount,
      uploadedAt: new Date().toISOString(),
    };
    await putText(mediaMetaKey(params.fileId), JSON.stringify(meta));
    return meta;
  }

  return null;
}

export async function getMediaMeta(
  fileId: string
): Promise<TributeMediaMeta | null> {
  if (!isValidFileId(fileId)) return null;
  const raw = await getText(mediaMetaKey(fileId));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as TributeMediaMeta;
  } catch {
    return null;
  }
}

export async function getMediaChunk(
  fileId: string,
  chunkIndex: number
): Promise<Uint8Array | null> {
  if (!isValidFileId(fileId) || chunkIndex < 0) return null;
  return getBinary(chunkKey(fileId, chunkIndex));
}

export async function deleteMedia(fileId: string): Promise<void> {
  if (!isValidFileId(fileId)) return;
  const meta = await getMediaMeta(fileId);
  if (meta) {
    for (let i = 0; i < meta.chunkCount; i++) {
      await deleteKey(chunkKey(fileId, i));
    }
  }
  await deleteKey(mediaMetaKey(fileId));

  // Best-effort cleanup of empty local directory
  if (!tryGetNetlifyStore()) {
    try {
      await fs.rm(localPathForKey(`media/${fileId}`), {
        recursive: true,
        force: true,
      });
    } catch {
      // Ignore cleanup errors
    }
  }
}

export async function saveRsvpRecord(record: RsvpRecord): Promise<void> {
  await putText(rsvpKey(record.referenceId), JSON.stringify(record, null, 2));
}

export async function getRsvpRecord(
  referenceId: string
): Promise<RsvpRecord | null> {
  if (!isValidReferenceId(referenceId)) return null;
  const raw = await getText(rsvpKey(referenceId));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as RsvpRecord;
  } catch {
    return null;
  }
}

export async function listRsvpRecords(): Promise<RsvpRecord[]> {
  const keys = await listKeys("rsvps/");
  const records: RsvpRecord[] = [];
  for (const key of keys) {
    if (!key.endsWith(".json")) continue;
    const raw = await getText(key);
    if (!raw) continue;
    try {
      records.push(JSON.parse(raw) as RsvpRecord);
    } catch {
      // Skip malformed entry
    }
  }
  records.sort(
    (a, b) =>
      new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
  );
  return records;
}

export async function deleteRsvpRecord(referenceId: string): Promise<boolean> {
  const record = await getRsvpRecord(referenceId);
  if (!record) return false;
  for (const item of record.media ?? []) {
    await deleteMedia(item.fileId);
  }
  await deleteKey(rsvpKey(referenceId));
  return true;
}

export async function saveBookingRecord(
  record: BookingRequestRecord
): Promise<void> {
  await putText(bookingKey(record.referenceId), JSON.stringify(record, null, 2));
}

export async function listBookingRecords(): Promise<BookingRequestRecord[]> {
  const keys = await listKeys("bookings/");
  const records: BookingRequestRecord[] = [];
  for (const key of keys) {
    if (!key.endsWith(".json")) continue;
    const raw = await getText(key);
    if (!raw) continue;
    try {
      records.push(JSON.parse(raw) as BookingRequestRecord);
    } catch {
      // Skip malformed entry
    }
  }
  records.sort(
    (a, b) =>
      new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
  );
  return records;
}

export async function deleteBookingRecord(referenceId: string): Promise<boolean> {
  if (!isValidBookingRef(referenceId)) return false;
  const raw = await getText(bookingKey(referenceId));
  if (!raw) return false;
  await deleteKey(bookingKey(referenceId));
  return true;
}

export async function saveCallbackRecord(
  record: CallbackRequestRecord
): Promise<void> {
  await putText(callbackKey(record.referenceId), JSON.stringify(record, null, 2));
}

export async function listCallbackRecords(): Promise<CallbackRequestRecord[]> {
  const keys = await listKeys("callbacks/");
  const records: CallbackRequestRecord[] = [];
  for (const key of keys) {
    if (!key.endsWith(".json")) continue;
    const raw = await getText(key);
    if (!raw) continue;
    try {
      records.push(JSON.parse(raw) as CallbackRequestRecord);
    } catch {
      // Skip malformed entry
    }
  }
  records.sort(
    (a, b) =>
      new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
  );
  return records;
}

export async function deleteCallbackRecord(referenceId: string): Promise<boolean> {
  if (!isValidCallbackRef(referenceId)) return false;
  const raw = await getText(callbackKey(referenceId));
  if (!raw) return false;
  await deleteKey(callbackKey(referenceId));
  return true;
}

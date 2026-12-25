import crypto from "node:crypto";

const COOKIE_NAME = "orion_admin_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getConfiguredPassword(): string {
  return process.env.ADMIN_DASHBOARD_PASSWORD?.trim() ?? "";
}

function getSigningKey(password: string): Buffer {
  return crypto
    .createHash("sha256")
    .update(`orion-admin-session:${password}`)
    .digest();
}

export function isAdminConfigured(): boolean {
  return getConfiguredPassword().length > 0;
}

export function verifyAdminPassword(candidate: string): boolean {
  const expected = getConfiguredPassword();
  if (!expected || !candidate) return false;
  const expectedHash = crypto.createHash("sha256").update(expected).digest();
  const candidateHash = crypto.createHash("sha256").update(candidate).digest();
  return crypto.timingSafeEqual(expectedHash, candidateHash);
}

export function createAdminSessionToken(): string {
  const password = getConfiguredPassword();
  if (!password) {
    throw new Error("ADMIN_DASHBOARD_PASSWORD is not configured.");
  }
  const expiresAt = String(Date.now() + SESSION_MAX_AGE_SECONDS * 1000);
  const sig = crypto
    .createHmac("sha256", getSigningKey(password))
    .update(expiresAt)
    .digest("hex");
  return `${expiresAt}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const password = getConfiguredPassword();
  if (!password) return false;

  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return false;

  const expiresAtStr = token.slice(0, dotIdx);
  const providedSig = token.slice(dotIdx + 1);
  const expiresAt = Number(expiresAtStr);
  if (!Number.isFinite(expiresAt) || Date.now() >= expiresAt) {
    return false;
  }

  const expectedSig = crypto
    .createHmac("sha256", getSigningKey(password))
    .update(expiresAtStr)
    .digest("hex");

  const expectedBuf = Buffer.from(expectedSig, "utf8");
  const providedBuf = Buffer.from(providedSig, "utf8");
  if (expectedBuf.length !== providedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

function parseCookieHeader(header: string | null): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(";")) {
    const eq = part.indexOf("=");
    if (eq <= 0) continue;
    const key = part.slice(0, eq).trim();
    const val = part.slice(eq + 1).trim();
    if (key) {
      try {
        out[key] = decodeURIComponent(val);
      } catch {
        out[key] = val;
      }
    }
  }
  return out;
}

export function isAdminRequest(req: Request): boolean {
  const cookies = parseCookieHeader(req.headers.get("cookie"));
  return verifyAdminSessionToken(cookies[COOKIE_NAME]);
}

export function buildAdminCookieHeader(token: string): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${SESSION_MAX_AGE_SECONDS}${secure}`;
}

export function buildClearAdminCookieHeader(): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${secure}`;
}

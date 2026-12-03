import crypto from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "muthaf_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function getSigningSecret(): string | null {
  const explicit = process.env.SESSION_SECRET?.trim();
  if (explicit) return explicit;
  const fallback = process.env.ADMIN_PASSWORD?.trim();
  if (fallback) {
    return crypto.createHash("sha256").update(`muthaf-session-${fallback}`).digest("hex");
  }
  return null;
}

export function isAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD?.trim());
}

export function verifyAdminPassword(input: string): boolean {
  const expected = process.env.ADMIN_PASSWORD?.trim();
  if (!expected || !input) return false;

  const expectedBuf = Buffer.from(expected, "utf8");
  const inputBuf = Buffer.from(input, "utf8");
  if (expectedBuf.length !== inputBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(expectedBuf, inputBuf);
}

export function createAdminSessionToken(now = Date.now()): string | null {
  const secret = getSigningSecret();
  if (!secret) return null;

  const payload = JSON.stringify({
    role: "curator",
    exp: now + SESSION_TTL_MS,
  });
  const encodedPayload = Buffer.from(payload, "utf8").toString("base64url");
  const signature = crypto
    .createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("base64url");
  return `${encodedPayload}.${signature}`;
}

export function verifyAdminSessionToken(token?: string | null, now = Date.now()): boolean {
  if (!token || !isAdminConfigured()) return false;
  const secret = getSigningSecret();
  if (!secret) return false;

  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return false;

  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("base64url");

  const sigBuf = Buffer.from(signature, "utf8");
  const expectedBuf = Buffer.from(expectedSignature, "utf8");
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const decoded = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8")) as {
      role?: string;
      exp?: number;
    };
    if (decoded.role !== "curator") return false;
    if (typeof decoded.exp !== "number" || decoded.exp < now) return false;
    return true;
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}

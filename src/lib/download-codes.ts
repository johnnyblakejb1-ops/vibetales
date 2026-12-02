// ============================================================
// SERVER-ONLY download-pass machinery.
// This file is never imported by a client component, so neither
// the codes nor the signing secret can be found in page source.
//
// Flow (same economy as premium unlocks):
//   1. Reader sends `site.downloads.price` to the MoMo number.
//   2. Reader WhatsApps you the transaction ID.
//   3. You confirm, then send them ONE code from the list below.
//   4. They paste it once — every classic film is downloadable
//      from any device until the pass expires (they carry the
//      pass token on that device; a fresh device needs a new code).
//
// A code self-validates (it must appear in the list) and mints a
// signed pass token; the token is HMAC-signed here and cannot be
// forged without this secret.
//
// Add or remove codes freely — a code grants ONE device.
// ============================================================
import crypto from "node:crypto";

export const DOWNLOAD_CODES: string[] = [
  "DL-4VUQ-37Y4",
  "DL-FZW2-9Z5S",
  "DL-SQ6Q-EW4Y",
  "DL-KGBQ-UKK6",
  "DL-G8R2-MQDY",
  "DL-67VN-JM32",
  "DL-56NS-MY5X",
  "DL-BKBC-9LPR",
  "DL-J3P2-UV3H",
  "DL-9AS8-EWJ2",
  "DL-3HTV-EERD",
  // "DL-76TU-EXA3", // USED — deploy-test code, do not sell
];

// Signing secret for pass tokens. Rotate it whenever you want every
// existing pass to die: change it, redeploy, issue new codes.
const PASS_SECRET =
  "48cf50ef9f7f9521e873e2009ef5e382239fbf156f8f72db3eae4cfbcf51f94a";

export function downloadCodeIsValid(code: unknown): boolean {
  if (typeof code !== "string") return false;
  const clean = code.trim().toUpperCase();
  return clean.length > 0 && DOWNLOAD_CODES.includes(clean);
}

// ------------------------------------------------------------
// Pass tokens — payload.sig, both base64url
// payload = { d: deviceId, exp: epochMs, iat: epochMs }
// ------------------------------------------------------------
function b64url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function sign(payload: string): string {
  return b64url(crypto.createHmac("sha256", PASS_SECRET).update(payload).digest());
}

export function mintPassToken(deviceId: string, days: number): {
  token: string;
  exp: number;
} {
  const now = Date.now();
  const exp = now + Math.max(1, Math.round(days)) * 24 * 60 * 60 * 1000;
  const payload = b64url(JSON.stringify({ d: deviceId, exp, iat: now }));
  return { token: `${payload}.${sign(payload)}`, exp };
}

export function verifyPassToken(
  token: unknown,
  deviceId: unknown,
): { ok: boolean; exp: number } {
  if (typeof token !== "string" || typeof deviceId !== "string" || !deviceId) {
    return { ok: false, exp: 0 };
  }
  const dot = token.indexOf(".");
  if (dot <= 0) return { ok: false, exp: 0 };
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  if (sig.length === 0 || sign(payload) !== sig) return { ok: false, exp: 0 };
  try {
    const json = JSON.parse(
      Buffer.from(payload.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString(),
    ) as { d?: string; exp?: number };
    if (json.d !== deviceId || typeof json.exp !== "number") {
      return { ok: false, exp: 0 };
    }
    if (Date.now() > json.exp) return { ok: false, exp: json.exp };
    return { ok: true, exp: json.exp };
  } catch {
    return { ok: false, exp: 0 };
  }
}

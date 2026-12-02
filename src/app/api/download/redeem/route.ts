// ============================================================
// POST /api/download/redeem — turn a paid code into a signed
// download pass bound to one device.
// Body: { code: string, deviceId: string }
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import {
  downloadCodeIsValid,
  mintPassToken,
} from "@/lib/download-codes";
import { site } from "@/config/site";

export const dynamic = "force-dynamic";

// tiny throttle: 10 redeem attempts per minute per IP — enough to
// make code guessing pointless, invisible to honest readers
const hits = new Map<string, { n: number; reset: number }>();
function throttled(ip: string): boolean {
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || now > h.reset) {
    hits.set(ip, { n: 1, reset: now + 60_000 });
    if (hits.size > 5000) hits.clear();
    return false;
  }
  h.n += 1;
  return h.n > 10;
}

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (throttled(ip)) {
    return NextResponse.json(
      { ok: false, error: "Too many attempts — wait a minute." },
      { status: 429 },
    );
  }

  let body: { code?: unknown; deviceId?: unknown };
  try {
    body = (await request.json()) as { code?: unknown; deviceId?: unknown };
  } catch {
    return NextResponse.json({ ok: false, error: "Bad request." }, { status: 400 });
  }

  const code = typeof body.code === "string" ? body.code.trim().toUpperCase() : "";
  const deviceId = typeof body.deviceId === "string" ? body.deviceId.slice(0, 80) : "";

  if (!code || !deviceId) {
    return NextResponse.json(
      { ok: false, error: "Code and device required." },
      { status: 400 },
    );
  }

  if (!downloadCodeIsValid(code)) {
    return NextResponse.json(
      { ok: false, error: "That code is not valid. Check it with the support chat." },
      { status: 403 },
    );
  }

  const { token, exp } = mintPassToken(deviceId, site.downloads.days);
  return NextResponse.json({ ok: true, token, exp });
}

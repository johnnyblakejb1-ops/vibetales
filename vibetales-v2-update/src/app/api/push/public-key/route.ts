// ============================================================
// GET /api/push/public-key — the browser needs the VAPID public
// key to subscribe. The key lives in Vercel env vars.
// ============================================================
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const publicKey = process.env.VAPID_PUBLIC_KEY;
  if (!publicKey) {
    return NextResponse.json({ ok: false, error: "not-configured" }, { status: 503 });
  }
  return NextResponse.json({ ok: true, publicKey });
}

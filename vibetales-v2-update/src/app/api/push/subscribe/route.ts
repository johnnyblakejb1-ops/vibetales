// ============================================================
// POST /api/push/subscribe — saves a browser push subscription so
// the owner can broadcast new-story / new-movie alerts later.
// ============================================================
import { NextResponse } from "next/server";
import { db, ensureSocial, socialReady } from "@/lib/social";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const data = await req.json().catch(() => ({}));
    const sub = data?.subscription;
    const endpoint = typeof sub?.endpoint === "string" ? sub.endpoint : "";
    const p256dh = typeof sub?.keys?.p256dh === "string" ? sub.keys.p256dh : "";
    const auth = typeof sub?.keys?.auth === "string" ? sub.keys.auth : "";
    const username =
      typeof data?.username === "string" && /^[a-z0-9_]{3,20}$/.test(data.username)
        ? data.username
        : null;

    if (!endpoint.startsWith("https://") || !p256dh || !auth) {
      return NextResponse.json({ ok: false, error: "Bad subscription." }, { status: 400 });
    }

    if (!socialReady()) {
      return NextResponse.json({ ok: false, error: "Not connected yet." }, { status: 503 });
    }
    await ensureSocial();

    await db().query(
      `INSERT INTO push_subscriptions (endpoint, p256dh, auth, username)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (endpoint) DO UPDATE SET p256dh = $2, auth = $3, username = $4`,
      [endpoint, p256dh, auth, username],
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("push subscribe error:", err);
    return NextResponse.json({ ok: false, error: "Could not save subscription." }, { status: 500 });
  }
}

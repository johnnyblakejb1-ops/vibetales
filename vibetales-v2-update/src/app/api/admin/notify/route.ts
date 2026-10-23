// ============================================================
// POST /api/admin/notify — the Owner Room "Broadcast" button.
// Sends a push notification to every subscribed device.
// Protected by ADMIN_PASSWORD, same as the story inbox.
// ============================================================
import { NextResponse } from "next/server";
import webpush from "web-push";
import { checkPassword } from "@/lib/submissions";
import { db, ensureSocial, socialReady } from "@/lib/social";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const data = await req.json().catch(() => ({}));
    if (!checkPassword(data?.password)) {
      return NextResponse.json({ ok: false, error: "Wrong password." }, { status: 401 });
    }

    const title = String(data?.title ?? "").trim() || "VibeTales";
    const body = String(data?.body ?? "").trim();
    const url = typeof data?.url === "string" && data.url.startsWith("/") ? data.url : "/";

    if (!body || body.length > 220) {
      return NextResponse.json(
        { ok: false, error: "Write a short message (1–220 characters)." },
        { status: 400 },
      );
    }
    if (title.length > 60) {
      return NextResponse.json({ ok: false, error: "Title is too long (max 60)." }, { status: 400 });
    }

    const publicKey = process.env.VAPID_PUBLIC_KEY;
    const privateKey = process.env.VAPID_PRIVATE_KEY;
    if (!publicKey || !privateKey) {
      return NextResponse.json(
        { ok: false, error: "Notifications are not switched on yet — add the two VAPID keys in Vercel (Settings → Environment Variables), then redeploy." },
        { status: 503 },
      );
    }

    if (!socialReady()) {
      return NextResponse.json({ ok: false, error: "Database not connected yet." }, { status: 503 });
    }
    await ensureSocial();

    webpush.setVapidDetails("mailto:hello@vibetales.app", publicKey, privateKey);

    const subsRes = await db().query(`SELECT endpoint, p256dh, auth FROM push_subscriptions`);
    const subs = subsRes.rows as { endpoint: string; p256dh: string; auth: string }[];

    if (subs.length === 0) {
      return NextResponse.json({ ok: true, sent: 0, dead: 0, note: "No devices are subscribed yet." });
    }

    const payload = JSON.stringify({ title, body, url });
    let sent = 0;
    let dead = 0;

    await Promise.all(
      subs.map(async (sub) => {
        try {
          await webpush.sendNotification(
            { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
            payload,
          );
          sent += 1;
        } catch (err) {
          const status = (err as { statusCode?: number }).statusCode;
          if (status === 404 || status === 410) {
            // Subscription expired — clean it up.
            await db().query(`DELETE FROM push_subscriptions WHERE endpoint = $1`, [sub.endpoint]);
            dead += 1;
          } else {
            console.error("push send error:", status, String(err).slice(0, 120));
          }
        }
      }),
    );

    return NextResponse.json({ ok: true, sent, dead });
  } catch (err) {
    console.error("notify error:", err);
    return NextResponse.json({ ok: false, error: "Broadcast failed. Try again." }, { status: 500 });
  }
}

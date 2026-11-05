// ============================================================
// POST /api/progress — a signed-in reader pings this every time
// they open an episode. Fire-and-forget from the reader; failure
// is always silent (offline first).
// ============================================================
import { NextResponse } from "next/server";
import { authProfile } from "@/lib/social";
import { progressReady, saveProgress } from "@/lib/progress";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!progressReady()) {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
  try {
    const data = (await req.json().catch(() => ({}))) as {
      username?: unknown;
      token?: unknown;
      seriesId?: unknown;
      ep?: unknown;
    };
    const me = await authProfile(data.username, data.token);
    if (!me) return NextResponse.json({ ok: false }, { status: 401 });

    const seriesId = typeof data.seriesId === "string" ? data.seriesId.slice(0, 80) : "";
    const ep = Math.max(1, Math.min(999, Number(data.ep) || 1));
    if (!seriesId) return NextResponse.json({ ok: false }, { status: 400 });

    await saveProgress(me.username, seriesId, ep);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("progress error:", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}

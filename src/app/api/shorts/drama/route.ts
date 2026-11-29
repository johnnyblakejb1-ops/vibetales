// /api/shorts/drama?slug=… — full episode list for one short drama.
// Every episode src is already a VibeTales-signed playlist proxy URL.
// Pass &r=1 to force a fresh upstream mirror resolution (used by the
// player when a stream dies mid-watch).
import { NextRequest, NextResponse } from "next/server";
import { shortsEpisodes } from "@/lib/shorts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const slug = (req.nextUrl.searchParams.get("slug") ?? "").trim().slice(0, 120);
  const force = req.nextUrl.searchParams.get("r") === "1";
  if (!slug) return NextResponse.json({ ok: false, error: "Missing slug." }, { status: 400 });
  try {
    const result = await shortsEpisodes(slug, force);
    if (!result) {
      return NextResponse.json({ ok: false, error: "Drama not found." }, { status: 404 });
    }
    return NextResponse.json({
      ok: true,
      drama: result.drama,
      healthy: result.mirror.healthy,
      // h264 plays everywhere; hevc needs a device that decodes it —
      // the player picks the right path (hls.js / native / honest message)
      videoCodec: result.mirror.codec,
      episodes: result.episodes,
    });
  } catch (err) {
    console.error("shorts drama error:", err);
    return NextResponse.json({ ok: false, error: "Upstream hiccup — try again." }, { status: 502 });
  }
}

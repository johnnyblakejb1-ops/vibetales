// /api/shorts/pl — HLS playlist relay. Fetches the upstream playlist
// and rewrites EVERY uri so the visitor's player only ever talks to
// VibeTales. Signed URLs only — no open relay.
import { NextRequest, NextResponse } from "next/server";
import { decodeUpstream, rewrittenPlaylistForUpstream, verifyProxySignature } from "@/lib/shorts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const u = req.nextUrl.searchParams.get("u");
  const k = req.nextUrl.searchParams.get("k");
  if (!u) return new NextResponse("missing u", { status: 400 });
  const parsed = decodeUpstream(u);
  if (!parsed) return new NextResponse("bad target", { status: 400 });
  if (!verifyProxySignature(parsed.href, k)) {
    return new NextResponse("bad signature", { status: 403 });
  }
  const rewritten = await rewrittenPlaylistForUpstream(u);
  if (!rewritten) return new NextResponse("playlist unavailable", { status: 502 });
  return new NextResponse(rewritten, {
    status: 200,
    headers: {
      "content-type": "application/vnd.apple.mpegurl",
      "cache-control": "public, max-age=300",
    },
  });
}

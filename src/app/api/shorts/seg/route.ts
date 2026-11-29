// /api/shorts/seg — raw media segment relay with HTTP Range support.
// Streams video/audio bytes through so the viewer's network tab only
// ever shows the VibeTales domain. Signed URLs only.
import { NextRequest, NextResponse } from "next/server";
import { decodeUpstream, proxyMedia, verifyProxySignature } from "@/lib/shorts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MIME_BY_EXT: Record<string, string> = {
  ".ts": "video/mp2t",
  ".mp4": "video/mp4",
  ".m4s": "video/iso.segment",
  ".aac": "audio/aac",
  ".key": "application/octet-stream",
};

export async function GET(req: NextRequest) {
  const u = req.nextUrl.searchParams.get("u");
  const k = req.nextUrl.searchParams.get("k");
  if (!u) return new NextResponse("missing u", { status: 400 });
  const parsed = decodeUpstream(u);
  if (!parsed) return new NextResponse("bad target", { status: 400 });
  if (!verifyProxySignature(parsed.href, k)) {
    return new NextResponse("bad signature", { status: 403 });
  }

  const range = req.headers.get("range");
  const upstream = await proxyMedia(parsed.href, range);
  if (!upstream) return new NextResponse("upstream unreachable", { status: 502 });
  if (!upstream.ok) return new NextResponse("upstream refused", { status: 502 });

  const pathExt = (parsed.pathname.match(/\.[a-z0-9]+$/i) ?? [""])[0].toLowerCase();
  const headers = new Headers();
  // known media extensions get the correct mime — some upstreams label
  // .ts segments with nonsense like text/vnd.trolltech.linguist
  headers.set(
    "content-type",
    MIME_BY_EXT[pathExt] ?? upstream.headers.get("content-type") ?? "application/octet-stream",
  );
  const len = upstream.headers.get("content-length");
  if (len) headers.set("content-length", len);
  const crange = upstream.headers.get("content-range");
  if (crange) headers.set("content-range", crange);
  headers.set("accept-ranges", upstream.headers.get("accept-ranges") ?? "bytes");
  headers.set("cache-control", "public, max-age=86400");

  return new NextResponse(upstream.body, { status: upstream.status, headers });
}

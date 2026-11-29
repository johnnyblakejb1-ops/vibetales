// /api/shorts/img — cover art relay. Keeps poster hosts invisible.
import { NextRequest, NextResponse } from "next/server";
import { decodeUpstream, proxyMedia, verifyProxySignature } from "@/lib/shorts";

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
  const upstream = await proxyMedia(parsed.href, null, 15000);
  if (!upstream || !upstream.ok) return new NextResponse("unavailable", { status: 502 });
  const headers = new Headers();
  headers.set("content-type", upstream.headers.get("content-type") ?? "image/webp");
  const len = upstream.headers.get("content-length");
  if (len) headers.set("content-length", len);
  headers.set("cache-control", "public, max-age=604800");
  return new NextResponse(upstream.body, { status: 200, headers });
}

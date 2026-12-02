// ============================================================
// GET /api/download/file/[slug]?t=<token>&d=<deviceId>
// The paid door to the actual MP4 files we hold (public-domain
// classics). Verifies the signed pass, then 302s to the file.
// No pass, expired pass or wrong device → 403, no file.
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { verifyPassToken } from "@/lib/download-codes";
import { movieBySlug } from "@/lib/movies";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

export async function GET(request: NextRequest, { params }: Params) {
  const { slug } = await params;
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("t");
  const device = searchParams.get("d");

  const { ok } = verifyPassToken(token, device);
  if (!ok) {
    return NextResponse.json(
      { ok: false, error: "Download pass required." },
      { status: 403 },
    );
  }

  const movie = movieBySlug(slug);
  if (!movie || !movie.stream) {
    return NextResponse.json(
      { ok: false, error: "Film not found." },
      { status: 404 },
    );
  }

  return NextResponse.redirect(movie.stream, {
    status: 302,
    headers: { "cache-control": "no-store" },
  });
}

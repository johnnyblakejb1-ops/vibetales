// /api/shorts/total?slug= — ultra-light episode count for feed panels.
// One cached detail fetch per drama; the mirror resolution (heavy) is
// deliberately NOT done here.
import { NextRequest, NextResponse } from "next/server";
import { shortsDetail } from "@/lib/shorts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const slug = (req.nextUrl.searchParams.get("slug") ?? "").trim().slice(0, 120);
  if (!slug) return NextResponse.json({ ok: false, error: "Missing slug." }, { status: 400 });
  try {
    const drama = await shortsDetail(slug);
    if (!drama) return NextResponse.json({ ok: false }, { status: 404 });
    return NextResponse.json({
      ok: true,
      slug,
      total: drama.total,
      title: drama.title,
      tags: drama.tags,
    });
  } catch {
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}

// /api/shorts/suggest?q= — instant search suggestions for the Shorts page.
import { NextRequest, NextResponse } from "next/server";
import { shortsSuggest } from "@/lib/shorts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 60);
  if (q.length < 2) return NextResponse.json({ ok: true, items: [] });
  const items = await shortsSuggest(q);
  return NextResponse.json({ ok: true, items });
}

// /api/shorts/search?q= — full catalog search (up to ~48 results).
import { NextRequest, NextResponse } from "next/server";
import { shortsSearch } from "@/lib/shorts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 60);
  if (q.length < 2) return NextResponse.json({ ok: true, items: [] });
  const items = await shortsSearch(q);
  return NextResponse.json({ ok: true, items });
}

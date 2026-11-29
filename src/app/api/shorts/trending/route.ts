// /api/shorts/trending — the trending grid shown before a search starts.
import { NextResponse } from "next/server";
import { shortsTrending } from "@/lib/shorts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const items = await shortsTrending();
  return NextResponse.json({ ok: true, items });
}

// /api/shorts/queue — the binge-feed candidate source.
// POST { seen?: string[], weights?: Record<string,number>, limit?: number }
// The client sends only anonymous taste signals (trope weights + slugs it
// has already seen); the server assembles a fresh, diverse candidate pool
// and returns it. Ranking happens on the client — upstream never learns
// anything about our visitors.
import { NextRequest, NextResponse } from "next/server";
import { shortsFeedPool } from "@/lib/shorts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let body: { seen?: unknown; weights?: unknown; limit?: unknown } = {};
  try {
    body = (await req.json()) as typeof body;
  } catch {
    // empty body is fine — cold start
  }

  const seen = Array.isArray(body.seen)
    ? body.seen.filter((s): s is string => typeof s === "string").slice(0, 400)
    : [];
  const weights: Record<string, number> = {};
  if (body.weights && typeof body.weights === "object") {
    for (const [k, v] of Object.entries(body.weights as Record<string, unknown>).slice(0, 40)) {
      if (typeof v === "number" && Number.isFinite(v)) {
        weights[k.toLowerCase().slice(0, 60)] = Math.max(-50, Math.min(100, v));
      }
    }
  }
  const limit = Math.min(Math.max(6, Number(body.limit) || 40), 80);
  const seenSet = new Set(seen);

  try {
    const pool = await shortsFeedPool(weights, Math.random, seenSet.size);
    // score server-side: taste affinity + a jitter so every visitor's feed differs
    const scored = pool
      .filter((c) => !seenSet.has(c.slug))
      .map((c) => ({
        ...c,
        hint:
          (c.trope && weights[normalize(c.trope)] ? weights[normalize(c.trope)] * 2 : 0) +
          Math.random() * 12,
      }))
      .sort((a, b) => b.hint - a.hint)
      .slice(0, limit);
    return NextResponse.json({ ok: true, items: scored });
  } catch (err) {
    console.error("shorts queue error:", err);
    return NextResponse.json({ ok: false, error: "Upstream hiccup — try again." }, { status: 502 });
  }
}

function normalize(label: string): string {
  return label.toLowerCase().trim();
}

// ============================================================
// GET /api/episodes/state — the one public feed that keeps every
// phone in sync with the Owner Room:
//   • which episodes are Free / Locked right now (owner switches)
//   • which episodes the owner ADDED to existing stories
// Episode TEXT is never sent here — locked or not — only titles,
// hooks and lock states. Bodies arrive separately, gated.
// ============================================================
import { NextResponse } from "next/server";
import { series } from "@/content";
import {
  ensureUnlockTables,
  getLockOverrides,
  listExtraEpisodes,
  unlocksReady,
} from "@/lib/unlocks";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!unlocksReady()) {
    // No database connected yet — the site still works with the
    // lock states that ship inside the app.
    return NextResponse.json({ ok: true, ready: false, series: [], locks: {}, extras: {} });
  }

  try {
    await ensureUnlockTables();
    const [locks, extras] = await Promise.all([getLockOverrides(), listExtraEpisodes()]);

    const extrasBySeries: Record<string, unknown[]> = {};
    for (const e of extras) {
      if (!extrasBySeries[e.series_id]) extrasBySeries[e.series_id] = [];
      const firstPara = e.body.split("\n\n")[0] ?? "";
      extrasBySeries[e.series_id].push({
        id: e.id,
        n: e.ep,
        title: e.title,
        minutes: e.minutes,
        hook: firstPara.length > 140 ? `${firstPara.slice(0, 140).trim()}…` : firstPara,
        locked: e.locked,
      });
    }

    // Series metadata (no bodies) so the Owner Room can render the switches.
    const meta = series.map((s) => ({
      id: s.id,
      title: s.title,
      tagline: s.tagline,
      episodes: s.episodes.map((e) => ({
        n: e.n,
        title: e.title,
        minutes: e.minutes,
        hook: e.hook,
        premium: !!e.premium,
      })),
    }));

    return NextResponse.json({
      ok: true,
      ready: true,
      series: meta,
      locks,
      extras: extrasBySeries,
    });
  } catch (err) {
    console.error("episodes state error:", err);
    return NextResponse.json({ ok: false, error: "Could not load episode states." }, { status: 500 });
  }
}

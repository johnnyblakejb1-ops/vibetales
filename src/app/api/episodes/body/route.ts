// ============================================================
// GET /api/episodes/body?series=<id>&ep=<n>&u=<name>&t=<token>
//
// Delivers the TEXT of an episode the Owner ADDED to an existing
// story (those bodies live only on the server — a locked one never
// leaves it). Built-in story episodes keep their text inside the
// app itself and never pass through here.
//
// The text is sent only when: the episode is free, OR the reader's
// account holds an unlock for that story (direct grant or "all").
// ============================================================
import { NextResponse } from "next/server";
import { authProfile } from "@/lib/social";
import { ensureUnlockTables, getExtraEpisode, hasUnlock, unlocksReady } from "@/lib/unlocks";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const seriesId = url.searchParams.get("series") ?? "";
  const ep = Number(url.searchParams.get("ep"));
  const username = url.searchParams.get("u");
  const token = url.searchParams.get("t");

  if (!seriesId || !Number.isInteger(ep)) {
    return NextResponse.json({ ok: false, error: "Bad episode." }, { status: 400 });
  }
  if (!unlocksReady()) {
    return NextResponse.json({ ok: false, error: "Not connected yet. Try again soon." }, { status: 503 });
  }

  try {
    await ensureUnlockTables();
    const row = await getExtraEpisode(seriesId, ep);
    if (!row) {
      return NextResponse.json({ ok: false, error: "Episode not found." }, { status: 404 });
    }

    if (row.locked) {
      const me = username && token ? await authProfile(username, token) : null;
      const allowed = me ? await hasUnlock(me.username, seriesId) : false;
      if (!allowed) {
        return NextResponse.json(
          { ok: false, error: "This episode is locked." },
          { status: 403 },
        );
      }
    }

    return NextResponse.json({ ok: true, title: row.title, body: row.body });
  } catch (err) {
    console.error("episode body error:", err);
    return NextResponse.json({ ok: false, error: "Could not load the episode." }, { status: 500 });
  }
}

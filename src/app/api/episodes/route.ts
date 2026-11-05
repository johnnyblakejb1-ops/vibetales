// ============================================================
// POST /api/episodes — the Owner Room's remote control for stories.
// Password-gated (ADMIN_PASSWORD). Actions:
//
//   lock      { seriesId, ep, locked }  force Free/Locked on any episode
//   resetLock { seriesId, ep }          back to the story's default
//   add       { seriesId, title, body, minutes, locked }
//                                       new episode appended to a story —
//                                       the story "knows" it's the continuation
//   edit      { id, title, body, minutes, locked }   (owner-added episodes)
//   delete    { id }                                  (owner-added episodes)
//
// New episodes are LOCKED by default — that is what keeps a story
// selling after its free sample ends.
// ============================================================
import { NextResponse } from "next/server";
import { series } from "@/content";
import { checkPassword } from "@/lib/submissions";
import {
  addExtraEpisode,
  clearLockOverride,
  deleteExtraEpisode,
  ensureUnlockTables,
  nextEpisodeNumber,
  setLockOverride,
  unlocksReady,
  updateExtraEpisode,
} from "@/lib/unlocks";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function staticMaxEp(seriesId: string): number {
  const s = series.find((x) => x.id === seriesId);
  return s ? Math.max(...s.episodes.map((e) => e.n), 0) : 0;
}

export async function POST(req: Request) {
  const data = await req.json().catch(() => ({}));
  const action = String(data?.action ?? "");

  if (!checkPassword(data?.password)) {
    return NextResponse.json({ ok: false, error: "Wrong password." }, { status: 401 });
  }

  if (!unlocksReady()) {
    return NextResponse.json(
      { ok: false, error: "Database not connected yet. Create it in Vercel (Storage tab), then redeploy." },
      { status: 503 },
    );
  }

  try {
    await ensureUnlockTables();

    if (action === "lock") {
      const seriesId = String(data?.seriesId ?? "");
      const ep = Number(data?.ep);
      const locked = Boolean(data?.locked);
      if (!seriesId || !Number.isInteger(ep)) {
        return NextResponse.json({ ok: false, error: "Bad episode." }, { status: 400 });
      }
      await setLockOverride(seriesId, ep, locked);
      return NextResponse.json({ ok: true, locked });
    }

    if (action === "resetLock") {
      const seriesId = String(data?.seriesId ?? "");
      const ep = Number(data?.ep);
      if (!seriesId || !Number.isInteger(ep)) {
        return NextResponse.json({ ok: false, error: "Bad episode." }, { status: 400 });
      }
      await clearLockOverride(seriesId, ep);
      return NextResponse.json({ ok: true });
    }

    if (action === "add") {
      const seriesId = String(data?.seriesId ?? "");
      const title = String(data?.title ?? "").trim();
      const body = String(data?.body ?? "").trim();
      const minutes = Math.min(Math.max(Number(data?.minutes) || 6, 1), 60);
      const locked = data?.locked === undefined ? true : Boolean(data?.locked); // locked by default

      if (!series.find((x) => x.id === seriesId)) {
        return NextResponse.json({ ok: false, error: "Unknown story." }, { status: 400 });
      }
      if (title.length < 2 || title.length > 120) {
        return NextResponse.json({ ok: false, error: "Episode title needs 2–120 characters." }, { status: 400 });
      }
      if (body.length < 200) {
        return NextResponse.json(
          { ok: false, error: "The episode text is too short — write at least a few paragraphs (200+ characters)." },
          { status: 400 },
        );
      }
      if (body.length > 80000) {
        return NextResponse.json({ ok: false, error: "Episode text is too long (80k characters max)." }, { status: 400 });
      }

      const ep = await nextEpisodeNumber(seriesId, staticMaxEp(seriesId));
      const row = await addExtraEpisode({ seriesId, ep, title, body, minutes, locked });
      return NextResponse.json({ ok: true, episode: { id: row.id, n: row.ep, title: row.title, locked: row.locked } });
    }

    if (action === "edit") {
      const id = Number(data?.id);
      if (!Number.isInteger(id)) {
        return NextResponse.json({ ok: false, error: "Bad episode id." }, { status: 400 });
      }
      const patch: { title?: string; body?: string; minutes?: number; locked?: boolean } = {};
      if (data?.title !== undefined) {
        const t = String(data.title).trim();
        if (t.length < 2 || t.length > 120) {
          return NextResponse.json({ ok: false, error: "Episode title needs 2–120 characters." }, { status: 400 });
        }
        patch.title = t;
      }
      if (data?.body !== undefined) {
        const b = String(data.body).trim();
        if (b.length < 200) {
          return NextResponse.json({ ok: false, error: "Episode text too short (200+ characters)." }, { status: 400 });
        }
        patch.body = b;
      }
      if (data?.minutes !== undefined) patch.minutes = Math.min(Math.max(Number(data.minutes) || 6, 1), 60);
      if (data?.locked !== undefined) patch.locked = Boolean(data.locked);
      await updateExtraEpisode(id, patch);
      return NextResponse.json({ ok: true });
    }

    if (action === "delete") {
      const id = Number(data?.id);
      if (!Number.isInteger(id)) {
        return NextResponse.json({ ok: false, error: "Bad episode id." }, { status: 400 });
      }
      await deleteExtraEpisode(id);
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ ok: false, error: "Unknown action." }, { status: 400 });
  } catch (err) {
    console.error("episodes manage error:", err);
    return NextResponse.json({ ok: false, error: "Something went wrong. Try again." }, { status: 500 });
  }
}

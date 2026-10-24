// ============================================================
// POST /api/admin/readers — for the Owner Room's @ dropdown.
// Given a story, return the signed-in readers of THAT story
// (live reading progress + people who commented on its episodes),
// each flagged with whether the Owner already unlocked them.
// Body: { password, seriesId }
// ============================================================
import { NextResponse } from "next/server";
import { checkPassword } from "@/lib/submissions";
import { ensureUnlockTables, listUnlocks } from "@/lib/unlocks";
import { progressReady, readersOfStory, type ReaderRow } from "@/lib/progress";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const data = (await req.json().catch(() => ({}))) as {
    password?: unknown;
    seriesId?: unknown;
  };
  if (!checkPassword(data.password)) {
    return NextResponse.json({ ok: false, error: "Wrong password." }, { status: 401 });
  }

  const seriesId = typeof data.seriesId === "string" ? data.seriesId.trim().slice(0, 80) : "";
  if (!seriesId) {
    return NextResponse.json({ ok: true, readers: [] });
  }
  if (!progressReady()) {
    // No database connected — nothing to suggest, but never break the room.
    return NextResponse.json({ ok: true, readers: [] });
  }

  try {
    await ensureUnlockTables();
    const [readers, unlocks] = await Promise.all([
      readersOfStory(seriesId),
      listUnlocks(),
    ]);
    const granted = new Set(
      unlocks.filter((u) => u.series_id === seriesId || u.series_id === "*").map((u) => u.username),
    );
    const merged: ReaderRow[] = readers.map((r) => ({ ...r, unlocked: granted.has(r.username) }));
    // Anyone with an unlock but no progress/comment yet still deserves a row.
    for (const name of granted) {
      if (!merged.some((r) => r.username === name)) {
        merged.unshift({ username: name, lastEp: null, lastAt: null, unlocked: true, commenter: false });
      }
    }
    return NextResponse.json({ ok: true, readers: merged });
  } catch (err) {
    console.error("admin readers error:", err);
    return NextResponse.json({ ok: false, error: "Could not load readers." }, { status: 500 });
  }
}

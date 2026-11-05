// ============================================================
// Reading progress — the server's memory of who is reading which
// story, and where they stopped. Two jobs:
//   1. Signed-in readers ping it every time they open an episode.
//   2. The Owner Room uses it to offer a dropdown of the readers
//      of a story, so granting an unlock is a tap, not typing.
// Table creates itself on first use, like every VibeTales table.
// ============================================================
import { db, dbReady } from "./submissions";

let ready = false;

export function progressReady(): boolean {
  return dbReady();
}

export async function ensureProgressTable(): Promise<void> {
  if (ready) return;
  await db().query(`
    CREATE TABLE IF NOT EXISTS reading_progress (
      username TEXT NOT NULL,
      series_id TEXT NOT NULL,
      ep INT NOT NULL DEFAULT 1,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (username, series_id)
    )
  `);
  ready = true;
}

/** Remember that this reader opened this episode. */
export async function saveProgress(
  username: string,
  seriesId: string,
  ep: number,
): Promise<void> {
  await ensureProgressTable();
  await db().query(
    `INSERT INTO reading_progress (username, series_id, ep)
     VALUES ($1, $2, $3)
     ON CONFLICT (username, series_id) DO UPDATE SET ep = $3, updated_at = NOW()`,
    [username, seriesId, ep],
  );
}

export type ReaderRow = {
  username: string;
  lastEp: number | null;
  lastAt: string | null;
  unlocked: boolean;
  commenter: boolean;
};

/**
 * Everyone the app knows has touched this story, best-first:
 * readers with live progress, then people who commented on its
 * episodes. (Unlock state is merged by the caller — it lives in
 * the unlocks table.)
 */
export async function readersOfStory(seriesId: string): Promise<ReaderRow[]> {
  await ensureProgressTable();
  const rows: ReaderRow[] = [];
  const seen = new Set<string>();

  const prog = await db().query(
    `SELECT username, MAX(ep) AS last_ep, MAX(updated_at) AS last_at
     FROM reading_progress
     WHERE series_id = $1
     GROUP BY username
     ORDER BY last_at DESC
     LIMIT 60`,
    [seriesId],
  );
  for (const r of prog.rows as { username: string; last_ep: number | null; last_at: string | null }[]) {
    if (!seen.has(r.username)) {
      seen.add(r.username);
      rows.push({ username: r.username, lastEp: r.last_ep, lastAt: r.last_at, unlocked: false, commenter: false });
    }
  }

  try {
    const com = await db().query(
      `SELECT DISTINCT username FROM comments WHERE target LIKE $1 LIMIT 60`,
      [`story:${seriesId}:%`],
    );
    for (const r of com.rows as { username: string }[]) {
      if (!seen.has(r.username)) {
        seen.add(r.username);
        rows.push({ username: r.username, lastEp: null, lastAt: null, unlocked: false, commenter: true });
      } else {
        const hit = rows.find((x) => x.username === r.username);
        if (hit) hit.commenter = true;
      }
    }
  } catch {
    // comments table not created yet on a fresh database — progress alone is fine
  }

  return rows;
}

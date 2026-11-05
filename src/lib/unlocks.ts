// ============================================================
// VibeTales lock & unlock engine (v4.2)
//
// Three tables, all self-creating on first use, same philosophy as
// the story inbox: zero manual database setup.
//
//   episode_locks  — the Owner's Free/Lock switches for episodes of
//                    the built-in stories (Hostel 12, Papa's Will…).
//                    Overrides the default that ships in the code.
//   extra_episodes — NEW episodes the Owner adds to an existing story
//                    from the Owner Room ("the story knows this is its
//                    continuation"). Locked by default.
//   user_unlocks   — "this lock opens for THIS reader": the Owner
//                    grants a story to a reader's @name after their
//                    MoMo payment. The unlock follows the reader onto
//                    every device they sign in from.
//
// Rule of the house: once a story goes on sale, every episode after
// the first locked one is locked too.
// ============================================================
import { db, dbReady } from "./submissions";

// ---- types -----------------------------------------------------------------

export type ExtraEpisodeRow = {
  id: number;
  series_id: string;
  ep: number;
  title: string;
  minutes: number;
  body: string;
  locked: boolean;
  created_at: string;
};

export type UserUnlockRow = {
  id: number;
  username: string;
  series_id: string; // story id, "story:<dbId>" for community premium stories, "*" = everything
  note: string | null;
  granted_by: string;
  created_at: string;
};

// ---- table bootstrap ---------------------------------------------------------

let tablesReady = false;

export async function ensureUnlockTables(): Promise<void> {
  if (tablesReady) return;
  await db().query(`
    CREATE TABLE IF NOT EXISTS episode_locks (
      series_id TEXT NOT NULL,
      ep INT NOT NULL,
      locked BOOLEAN NOT NULL DEFAULT true,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (series_id, ep)
    )
  `);
  await db().query(`
    CREATE TABLE IF NOT EXISTS extra_episodes (
      id SERIAL PRIMARY KEY,
      series_id TEXT NOT NULL,
      ep INT NOT NULL,
      title TEXT NOT NULL,
      minutes INT NOT NULL DEFAULT 6,
      body TEXT NOT NULL,
      locked BOOLEAN NOT NULL DEFAULT true,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (series_id, ep)
    )
  `);
  await db().query(`
    CREATE TABLE IF NOT EXISTS user_unlocks (
      id SERIAL PRIMARY KEY,
      username TEXT NOT NULL,
      series_id TEXT NOT NULL,
      note TEXT,
      granted_by TEXT NOT NULL DEFAULT 'owner',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (username, series_id)
    )
  `);
  tablesReady = true;
}

export function unlocksReady(): boolean {
  return dbReady();
}

// ---- episode_locks (owner's per-episode switches) ----------------------------

/** { "hostel-12": { "5": true } } — only the OVERRIDES live here. */
export async function getLockOverrides(): Promise<Record<string, Record<string, boolean>>> {
  const res = await db().query(`SELECT series_id, ep, locked FROM episode_locks`);
  const out: Record<string, Record<string, boolean>> = {};
  for (const r of res.rows as { series_id: string; ep: number; locked: boolean }[]) {
    if (!out[r.series_id]) out[r.series_id] = {};
    out[r.series_id][String(r.ep)] = r.locked;
  }
  return out;
}

export async function setLockOverride(seriesId: string, ep: number, locked: boolean): Promise<void> {
  await db().query(
    `INSERT INTO episode_locks (series_id, ep, locked, updated_at)
     VALUES ($1, $2, $3, NOW())
     ON CONFLICT (series_id, ep) DO UPDATE SET locked = $3, updated_at = NOW()`,
    [seriesId, ep, locked],
  );
}

export async function clearLockOverride(seriesId: string, ep: number): Promise<void> {
  await db().query(`DELETE FROM episode_locks WHERE series_id = $1 AND ep = $2`, [seriesId, ep]);
}

// ---- extra_episodes (owner-added continuation episodes) ----------------------

function mapExtra(r: Record<string, unknown>): ExtraEpisodeRow {
  return {
    id: r.id as number,
    series_id: r.series_id as string,
    ep: r.ep as number,
    title: r.title as string,
    minutes: (r.minutes as number) ?? 6,
    body: r.body as string,
    locked: (r.locked as boolean) ?? true,
    created_at: (r.created_at as string) ?? "",
  };
}

export async function listExtraEpisodes(seriesId?: string): Promise<ExtraEpisodeRow[]> {
  const res = seriesId
    ? await db().query(`SELECT * FROM extra_episodes WHERE series_id = $1 ORDER BY ep ASC`, [seriesId])
    : await db().query(`SELECT * FROM extra_episodes ORDER BY series_id, ep ASC`);
  return (res.rows as Record<string, unknown>[]).map(mapExtra);
}

export async function getExtraEpisode(seriesId: string, ep: number): Promise<ExtraEpisodeRow | null> {
  const res = await db().query(
    `SELECT * FROM extra_episodes WHERE series_id = $1 AND ep = $2 LIMIT 1`,
    [seriesId, ep],
  );
  const row = res.rows[0] as Record<string, unknown> | undefined;
  return row ? mapExtra(row) : null;
}

export async function nextEpisodeNumber(seriesId: string, staticMax: number): Promise<number> {
  const res = await db().query(`SELECT MAX(ep) AS m FROM extra_episodes WHERE series_id = $1`, [seriesId]);
  const dbMax = Number((res.rows[0] as { m: number | string | null }).m ?? 0);
  return Math.max(staticMax, dbMax, 0) + 1;
}

export async function addExtraEpisode(input: {
  seriesId: string;
  ep: number;
  title: string;
  body: string;
  minutes: number;
  locked: boolean;
}): Promise<ExtraEpisodeRow> {
  const res = await db().query(
    `INSERT INTO extra_episodes (series_id, ep, title, minutes, body, locked)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [input.seriesId, input.ep, input.title, input.minutes, input.body, input.locked],
  );
  return mapExtra(res.rows[0] as Record<string, unknown>);
}

export async function updateExtraEpisode(
  id: number,
  patch: { title?: string; body?: string; minutes?: number; locked?: boolean },
): Promise<void> {
  await db().query(
    `UPDATE extra_episodes SET
       title = COALESCE($2, title),
       body = COALESCE($3, body),
       minutes = COALESCE($4, minutes),
       locked = COALESCE($5, locked)
     WHERE id = $1`,
    [id, patch.title ?? null, patch.body ?? null, patch.minutes ?? null, patch.locked ?? null],
  );
}

export async function deleteExtraEpisode(id: number): Promise<void> {
  await db().query(`DELETE FROM extra_episodes WHERE id = $1`, [id]);
}

// ---- user_unlocks (a lock that opens for ONE reader) ---------------------------

export async function grantUnlock(
  username: string,
  seriesId: string,
  note: string | null,
  grantedBy = "owner",
): Promise<void> {
  await db().query(
    `INSERT INTO user_unlocks (username, series_id, note, granted_by)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (username, series_id) DO UPDATE SET note = COALESCE($3, user_unlocks.note)`,
    [username, seriesId, note, grantedBy],
  );
}

export async function revokeUnlock(username: string, seriesId: string): Promise<void> {
  await db().query(`DELETE FROM user_unlocks WHERE username = $1 AND series_id = $2`, [username, seriesId]);
}

export async function listUnlocks(): Promise<UserUnlockRow[]> {
  const res = await db().query(
    `SELECT id, username, series_id, note, granted_by, created_at
     FROM user_unlocks ORDER BY created_at DESC LIMIT 500`,
  );
  return res.rows as UserUnlockRow[];
}

/** Every story id unlocked for this reader (empty array = none). */
export async function unlocksFor(username: string): Promise<string[]> {
  const res = await db().query(`SELECT series_id FROM user_unlocks WHERE username = $1`, [username]);
  return (res.rows as { series_id: string }[]).map((r) => r.series_id);
}

/** True when this reader may open this story (direct grant or everything-grant). */
export async function hasUnlock(username: string, seriesId: string): Promise<boolean> {
  const res = await db().query(
    `SELECT 1 FROM user_unlocks WHERE username = $1 AND series_id IN ($2, '*') LIMIT 1`,
    [username, seriesId],
  );
  return res.rows.length > 0;
}

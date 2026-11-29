// ============================================================
// VibeTales social layer — accounts, comments, reactions, follows
// and push-notification subscriptions. Tables create themselves on
// first use, same philosophy as the story inbox (submissions.ts).
// ============================================================
import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { db, dbReady } from "./submissions";

// Re-exported so API routes can grab the pool from one place.
export { db };
export type Profile = { username: string; token: string };

/** Creates all social tables + the submissions author column on first use. */
export async function ensureSocial(): Promise<void> {
  await db().query(`
    CREATE TABLE IF NOT EXISTS profiles (
      id SERIAL PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      pass_hash TEXT NOT NULL,
      token TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await db().query(`
    CREATE TABLE IF NOT EXISTS comments (
      id SERIAL PRIMARY KEY,
      target TEXT NOT NULL,
      username TEXT NOT NULL,
      body TEXT NOT NULL,
      parent_id INT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await db().query(`
    CREATE TABLE IF NOT EXISTS reactions (
      target TEXT NOT NULL,
      username TEXT NOT NULL,
      value SMALLINT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (target, username)
    )
  `);
  await db().query(`
    CREATE TABLE IF NOT EXISTS follows (
      follower TEXT NOT NULL,
      followed TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (follower, followed)
    )
  `);
  await db().query(`
    CREATE TABLE IF NOT EXISTS push_subscriptions (
      endpoint TEXT PRIMARY KEY,
      p256dh TEXT NOT NULL,
      auth TEXT NOT NULL,
      username TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  // Older story rows have no account attached — add the column safely.
  await db().query(`ALTER TABLE submissions ADD COLUMN IF NOT EXISTS author_username TEXT`);
}

export function socialReady(): boolean {
  return dbReady();
}

// ---- passwords -----------------------------------------------------------

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 32).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const candidate = scryptSync(password, salt, 32);
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}

// ---- profiles ------------------------------------------------------------

export function normalizeUsername(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  // Self-healing: "Johnny Blake" -> "johnny_blake", "D.Q. 237!" -> "d_q_237".
  const name = raw
    .trim()
    .toLowerCase()
    .replace(/[\s\-.]+/g, "_")
    .replace(/[^a-z0-9_]/g, "")
    .replace(/_{2,}/g, "_")
    .replace(/^_+|_+$/g, "");
  return /^[a-z0-9_]{3,20}$/.test(name) ? name : null;
}

export async function createProfile(username: string, password: string): Promise<Profile> {
  const token = randomBytes(24).toString("hex");
  await db().query(
    `INSERT INTO profiles (username, pass_hash, token) VALUES ($1, $2, $3)`,
    [username, hashPassword(password), token],
  );
  return { username, token };
}

export async function loginProfile(username: string, password: string): Promise<Profile | null> {
  const result = await db().query(
    `SELECT pass_hash, token FROM profiles WHERE username = $1 LIMIT 1`,
    [username],
  );
  const row = result.rows[0] as { pass_hash: string; token: string } | undefined;
  if (!row || !verifyPassword(password, row.pass_hash)) return null;
  return { username, token: row.token };
}

/** Validates a username+token pair from the client. Returns null when not real. */
export async function authProfile(username: unknown, token: unknown): Promise<Profile | null> {
  if (typeof username !== "string" || typeof token !== "string") return null;
  const name = username.trim().toLowerCase();
  if (!/^[a-z0-9_]{3,20}$/.test(name)) return null;
  const result = await db().query(`SELECT token FROM profiles WHERE username = $1 LIMIT 1`, [name]);
  const row = result.rows[0] as { token: string } | undefined;
  if (!row || row.token !== token) return null;
  return { username: name, token };
}

export async function profileExists(username: string): Promise<boolean> {
  const result = await db().query(`SELECT 1 FROM profiles WHERE username = $1 LIMIT 1`, [username]);
  return result.rows.length > 0;
}

// ---- comments ------------------------------------------------------------

export type CommentRow = {
  id: number;
  username: string;
  body: string;
  parent_id: number | null;
  created_at: string;
  likes: number;
};

export async function listComments(target: string): Promise<CommentRow[]> {
  const result = await db().query(
    `SELECT c.id, c.username, c.body, c.parent_id, c.created_at,
            COALESCE(SUM(CASE WHEN r.value = 1 THEN 1 ELSE 0 END), 0) AS likes
     FROM comments c
     LEFT JOIN reactions r ON r.target = 'comment:' || c.id::text
     WHERE c.target = $1
     GROUP BY c.id
     ORDER BY c.created_at ASC
     LIMIT 300`,
    [target],
  );
  return result.rows as CommentRow[];
}

export async function addComment(
  target: string,
  username: string,
  body: string,
  parentId: number | null,
): Promise<CommentRow> {
  const result = await db().query(
    `INSERT INTO comments (target, username, body, parent_id)
     VALUES ($1, $2, $3, $4)
     RETURNING id, username, body, parent_id, created_at`,
    [target, username, body, parentId],
  );
  const row = result.rows[0] as Omit<CommentRow, "likes">;
  return { ...row, likes: 0 };
}

// ---- reactions -----------------------------------------------------------

export async function react(
  target: string,
  username: string,
  value: 1 | -1,
): Promise<{ likes: number; dislikes: number; mine: 0 | 1 | -1 }> {
  // Same reaction twice = take it back (toggle); a different value switches.
  const existing = await db().query(
    `SELECT value FROM reactions WHERE target = $1 AND username = $2 LIMIT 1`,
    [target, username],
  );
  const cur = (existing.rows[0] as { value: number } | undefined)?.value;
  if (cur === value) {
    await db().query(`DELETE FROM reactions WHERE target = $1 AND username = $2`, [target, username]);
  } else {
    await db().query(
      `INSERT INTO reactions (target, username, value) VALUES ($1, $2, $3)
       ON CONFLICT (target, username) DO UPDATE SET value = $3`,
      [target, username, value],
    );
  }
  return counts(target, username);
}

export async function counts(
  target: string,
  me?: string | null,
): Promise<{ likes: number; dislikes: number; mine: 0 | 1 | -1 }> {
  const result = await db().query(
    `SELECT
       COALESCE(SUM(CASE WHEN value = 1 THEN 1 ELSE 0 END), 0) AS likes,
       COALESCE(SUM(CASE WHEN value = -1 THEN 1 ELSE 0 END), 0) AS dislikes
     FROM reactions WHERE target = $1`,
    [target],
  );
  const row = result.rows[0] as { likes: string; dislikes: string };
  let mine: 0 | 1 | -1 = 0;
  if (me) {
    const r2 = await db().query(`SELECT value FROM reactions WHERE target = $1 AND username = $2 LIMIT 1`, [
      target,
      me,
    ]);
    const v = (r2.rows[0] as { value: number } | undefined)?.value;
    mine = v === 1 ? 1 : v === -1 ? -1 : 0;
  }
  return { likes: Number(row.likes), dislikes: Number(row.dislikes), mine };
}

// ---- follows -------------------------------------------------------------

export async function followFacts(
  target: string,
  me?: string | null,
): Promise<{ followers: number; isFollowing: boolean; exists: boolean }> {
  const exists = await profileExists(target);
  const cRes = await db().query(`SELECT COUNT(*) AS n FROM follows WHERE followed = $1`, [target]);
  const followers = Number((cRes.rows[0] as { n: string }).n);
  let isFollowing = false;
  if (me) {
    const fRes = await db().query(
      `SELECT 1 FROM follows WHERE follower = $1 AND followed = $2 LIMIT 1`,
      [me, target],
    );
    isFollowing = fRes.rows.length > 0;
  }
  return { followers, isFollowing, exists };
}

export async function setFollow(follower: string, followed: string, on: boolean): Promise<void> {
  if (on) {
    await db().query(
      `INSERT INTO follows (follower, followed) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
      [follower, followed],
    );
  } else {
    await db().query(`DELETE FROM follows WHERE follower = $1 AND followed = $2`, [follower, followed]);
  }
}

export async function followedBy(me: string): Promise<string[]> {
  const result = await db().query(`SELECT followed FROM follows WHERE follower = $1`, [me]);
  return (result.rows as { followed: string }[]).map((r) => r.followed);
}

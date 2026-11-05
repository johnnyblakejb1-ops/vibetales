// ============================================================
// VibeTales story inbox — small helper for reader submissions.
// Uses the free Vercel Postgres database you create in the
// Vercel dashboard (Storage tab). The table creates itself on
// first use, so there is nothing to set up by hand.
// ============================================================
import { createPool } from "@vercel/postgres";

export type SubmissionStatus = "pending" | "approved" | "rejected" | "premium";

export type Submission = {
  id: number;
  title: string;
  author: string;
  author_username: string | null;
  whatsapp: string | null;
  category: string | null;
  body: string;
  status: SubmissionStatus;
  createdAt: string;
};

let pool: ReturnType<typeof createPool> | null = null;

/**
 * Picks the best database address from the environment.
 * Vercel's Neon integration fills several variables — we prefer the
 * pooled one (POSTGRES_URL) and only ever accept real postgres://
 * addresses, so a leftover unrelated variable can never break the app.
 */
function pickConnectionString(): string | undefined {
  const candidates = [
    process.env.POSTGRES_URL,
    process.env.DATABASE_URL,
    process.env.POSTGRES_PRISMA_URL,
    process.env.POSTGRES_URL_NON_POOLING,
  ].filter((c): c is string => typeof c === "string" && c.startsWith("postgres"));
  // Neon marks its pooled address with "-pooler" — that's the one the
  // serverless functions should use.
  return candidates.find((c) => c.includes("-pooler") || c.includes("pgbouncer")) ?? candidates[0];
}

/** One shared database connection pool for the whole app. */
export function db() {
  if (!pool) {
    const connectionString = pickConnectionString();
    if (!connectionString) {
      throw new Error("NO_DATABASE");
    }
    pool = createPool({ connectionString });
  }
  return pool;
}

/** True when a real postgres database address is connected (Vercel fills these env vars). */
export function dbReady(): boolean {
  return Boolean(pickConnectionString());
}

/** Creates the submissions table on first use — safe to call often. */
export async function ensureTable() {
  await db().query(`
    CREATE TABLE IF NOT EXISTS submissions (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      whatsapp TEXT,
      category TEXT,
      body TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      author_username TEXT,
      genre TEXT
    )
  `);
  // Accounts arrived after the first table — add the column safely.
  await db().query(`ALTER TABLE submissions ADD COLUMN IF NOT EXISTS author_username TEXT`);
  // Genres arrived after that — same safe pattern.
  await db().query(`ALTER TABLE submissions ADD COLUMN IF NOT EXISTS genre TEXT`);
}

/** One DB row reshaped for the app: created_at -> createdAt (ISO string).
 *  Postgres hands us snake_case Date objects; every page in the app
 *  expects camelCase strings, so we rename ONCE here at the source. */
function shapeRow(row: Record<string, unknown>) {
  const { created_at, ...rest } = row;
  return {
    ...rest,
    createdAt:
      created_at instanceof Date
        ? created_at.toISOString()
        : typeof created_at === "string"
          ? created_at
          : null,
  };
}

/** Stories the owner approved — shown on the Community page. */
export async function listApproved(): Promise<
  { id: number; title: string; author: string; author_username: string | null; category: string | null; genre: string | null; body: string; createdAt: string | null }[]
> {
  const result = await db().query(
    `SELECT id, title, author, author_username, category, genre, body, created_at
     FROM submissions
     WHERE status = 'approved'
     ORDER BY created_at DESC
     LIMIT 100`,
  );
  return (result.rows as Record<string, unknown>[]).map(shapeRow) as { id: number; title: string; author: string; author_username: string | null; category: string | null; genre: string | null; body: string; createdAt: string | null }[];
}

/** Stories the owner put on sale — shown on the Premium shelf (paid unlocks). */
export async function listPremium(): Promise<
  { id: number; title: string; author: string; author_username: string | null; category: string | null; genre: string | null; body: string; createdAt: string | null }[]
> {
  const result = await db().query(
    `SELECT id, title, author, author_username, category, genre, body, created_at
     FROM submissions
     WHERE status = 'premium'
     ORDER BY created_at DESC
     LIMIT 100`,
  );
  return (result.rows as Record<string, unknown>[]).map(shapeRow) as { id: number; title: string; author: string; author_username: string | null; category: string | null; genre: string | null; body: string; createdAt: string | null }[];
}

/** One premium story by id — used by the unlock API to deliver the full text. */
export async function getPremiumById(
  id: number,
): Promise<{ id: number; title: string; author: string; body: string } | null> {
  const result = await db().query(
    `SELECT id, title, author, body FROM submissions WHERE id = $1 AND status = 'premium' LIMIT 1`,
    [id],
  );
  const row = result.rows[0] as { id: number; title: string; author: string; body: string } | undefined;
  return row ?? null;
}

/** Checks the password typed on the Owner Room page against the
 *  ADMIN_PASSWORD secret stored in Vercel (Settings → Environment Variables). */
export function checkPassword(password: unknown): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || typeof password !== "string") return false;
  return password.trim() === expected.trim();
}

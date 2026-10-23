// ============================================================
// VibeTales dramas — MOVIES people can add and watch on /series.
// Same philosophy as the story inbox: the table creates itself
// on first use, zero manual database setup.
//   status "pending" -> sent by a writer, waiting for the Owner
//   status "live"    -> playing in the Drama Series feed
//   status "hidden"  -> taken off the feed (still saved)
// ============================================================
import { db } from "./submissions";

export type DramaRow = {
  id: number;
  title: string;
  description: string;
  video_url: string;
  added_by: string;
  whatsapp: string | null;
  status: "pending" | "live" | "hidden";
  created_at: string;
};

export async function ensureDramas(): Promise<void> {
  await db().query(`
    CREATE TABLE IF NOT EXISTS dramas (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      video_url TEXT NOT NULL,
      added_by TEXT NOT NULL DEFAULT 'Owner',
      whatsapp TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}

function mapRow(r: Record<string, unknown>): DramaRow {
  return {
    id: r.id as number,
    title: r.title as string,
    description: (r.description as string) ?? "",
    video_url: r.video_url as string,
    added_by: (r.added_by as string) ?? "Owner",
    whatsapp: (r.whatsapp as string | null) ?? null,
    status: (r.status as DramaRow["status"]) ?? "pending",
    created_at: (r.created_at as string) ?? "",
  };
}

export async function createDrama(input: {
  title: string;
  description: string;
  videoUrl: string;
  addedBy: string;
  whatsapp: string | null;
  live: boolean;
}): Promise<DramaRow> {
  const res = await db().query(
    `INSERT INTO dramas (title, description, video_url, added_by, whatsapp, status)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [
      input.title,
      input.description,
      input.videoUrl,
      input.addedBy,
      input.whatsapp,
      input.live ? "live" : "pending",
    ],
  );
  return mapRow(res.rows[0]);
}

export async function listLiveDramas(): Promise<DramaRow[]> {
  const res = await db().query(
    `SELECT * FROM dramas WHERE status = 'live' ORDER BY id DESC LIMIT 60`,
  );
  return res.rows.map(mapRow);
}

export async function listAllDramas(): Promise<DramaRow[]> {
  const res = await db().query(
    `SELECT * FROM dramas
     ORDER BY CASE WHEN status = 'pending' THEN 0 ELSE 1 END, id DESC
     LIMIT 200`,
  );
  return res.rows.map(mapRow);
}

export async function setDramaStatus(id: number, status: DramaRow["status"]): Promise<void> {
  await db().query(`UPDATE dramas SET status = $2 WHERE id = $1`, [id, status]);
}

export async function deleteDrama(id: number): Promise<void> {
  await db().query(`DELETE FROM dramas WHERE id = $1`, [id]);
}

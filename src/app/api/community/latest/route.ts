// ============================================================
// GET /api/community/latest — the newest approved community
// stories, trimmed for the home page's spotlight rail.
// Public, read-only, no secrets: only status='approved' rows,
// bodies truncated to the first paragraph.
// ============================================================
import { NextResponse } from "next/server";
import { dbReady, ensureTable, listApproved } from "@/lib/submissions";

export const dynamic = "force-dynamic";

export type CommunityLatest = {
  id: number;
  title: string;
  author: string;
  authorUsername: string | null;
  genre: string | null;
  excerpt: string;
  createdAt: string;
};

export async function GET() {
  if (!dbReady()) return NextResponse.json({ ok: true, stories: [] });
  try {
    await ensureTable();
    const rows = await listApproved();
    const stories: CommunityLatest[] = rows.slice(0, 3).map((s) => ({
      id: s.id,
      title: s.title,
      author: s.author,
      authorUsername: s.author_username,
      genre: s.genre,
      excerpt:
        (s.body.split(/\n{2,}/)[0] ?? s.body).slice(0, 180).trimEnd() +
        (s.body.length > 180 ? "…" : ""),
      createdAt: typeof s.createdAt === "string" ? s.createdAt : "",
    }));
    return NextResponse.json({ ok: true, stories });
  } catch (err) {
    console.error("community latest error:", err);
    return NextResponse.json({ ok: true, stories: [] });
  }
}

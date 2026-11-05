// ============================================================
// POST /api/admin/list — Owner Room inbox.
// Sends back every submitted story so the owner can read and
// decide. Protected by the ADMIN_PASSWORD secret in Vercel.
// ============================================================
import { NextResponse } from "next/server";
import { db, dbReady, ensureTable, checkPassword } from "@/lib/submissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const data = await req.json().catch(() => ({}));
    if (!checkPassword(data?.password)) {
      return NextResponse.json({ ok: false, error: "Wrong password." }, { status: 401 });
    }

    if (!dbReady()) {
      return NextResponse.json(
        { ok: false, error: "Database not connected yet. Create it in the Vercel Storage tab, then redeploy." },
        { status: 503 },
      );
    }

    await ensureTable();
    const result = await db().query(
      `SELECT id, title, author, author_username, whatsapp, category, genre, body, status, created_at
       FROM submissions
       ORDER BY CASE WHEN status = 'pending' THEN 0 ELSE 1 END, created_at DESC
       LIMIT 300`,
    );

    const submissions = result.rows.map((r: Record<string, unknown>) => ({
      id: r.id,
      title: r.title,
      author: r.author,
      author_username: r.author_username ?? null,
      whatsapp: r.whatsapp,
      category: r.category,
      genre: r.genre ?? null,
      body: r.body,
      status: r.status,
      createdAt: r.created_at,
    }));

    return NextResponse.json({ ok: true, submissions });
  } catch (err) {
    console.error("admin list error:", err);
    return NextResponse.json(
      { ok: false, error: "Could not load submissions." },
      { status: 500 },
    );
  }
}

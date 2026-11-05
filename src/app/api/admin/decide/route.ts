// ============================================================
// POST /api/admin/decide — Owner Room buttons.
// publish  -> story goes live on the Community page (free)
// premium  -> story goes on sale on the Premium shelf (500 FCFA)
// reject   -> hide the story (kept in database)
// unpublish-> back to the pending list
// delete   -> remove it forever
// Protected by the ADMIN_PASSWORD secret in Vercel.
// ============================================================
import { NextResponse } from "next/server";
import { db, dbReady, ensureTable, checkPassword } from "@/lib/submissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ACTIONS: Record<string, string> = {
  publish: "approved",
  premium: "premium",
  reject: "rejected",
  unpublish: "pending",
};

export async function POST(req: Request) {
  try {
    const data = await req.json().catch(() => ({}));
    if (!checkPassword(data?.password)) {
      return NextResponse.json({ ok: false, error: "Wrong password." }, { status: 401 });
    }

    if (!dbReady()) {
      return NextResponse.json(
        { ok: false, error: "Database not connected yet." },
        { status: 503 },
      );
    }

    const id = Number(data?.id);
    const action = String(data?.action ?? "");
    if (!Number.isInteger(id)) {
      return NextResponse.json({ ok: false, error: "Bad story id." }, { status: 400 });
    }

    await ensureTable();

    if (action === "delete") {
      await db().query(`DELETE FROM submissions WHERE id = $1`, [id]);
      return NextResponse.json({ ok: true });
    }

    const status = ACTIONS[action];
    if (!status) {
      return NextResponse.json({ ok: false, error: "Unknown action." }, { status: 400 });
    }

    await db().query(`UPDATE submissions SET status = $1 WHERE id = $2`, [status, id]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("admin decide error:", err);
    return NextResponse.json(
      { ok: false, error: "Could not update the story." },
      { status: 500 },
    );
  }
}

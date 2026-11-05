// ============================================================
// /api/dramas/manage — Owner-only drama controls.
//   action "list"   -> every drama (pending first)
//   action "live"   -> put a drama on the Series feed
//   action "hide"   -> take it off the feed
//   action "delete" -> remove it forever
// Everything is gated by ADMIN_PASSWORD.
// ============================================================
import { NextResponse } from "next/server";
import {
  deleteDrama,
  ensureDramas,
  listAllDramas,
  setDramaStatus,
} from "@/lib/dramas";
import { checkPassword } from "@/lib/submissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const data = await req.json().catch(() => ({}));

    if (!checkPassword(data?.password)) {
      return NextResponse.json({ ok: false, error: "Wrong password." }, { status: 401 });
    }

    const action = typeof data?.action === "string" ? data.action : "list";

    try {
      await ensureDramas();

      if (action === "list") {
        const dramas = await listAllDramas();
        return NextResponse.json({ ok: true, dramas });
      }

      const id = Number(data?.id);
      if (!Number.isInteger(id) || id <= 0) {
        return NextResponse.json({ ok: false, error: "Which drama? (missing id)." }, { status: 400 });
      }

      if (action === "live") {
        await setDramaStatus(id, "live");
        return NextResponse.json({ ok: true, message: "Live on Drama Series." });
      }
      if (action === "hide") {
        await setDramaStatus(id, "hidden");
        return NextResponse.json({ ok: true, message: "Taken off the feed." });
      }
      if (action === "delete") {
        await deleteDrama(id);
        return NextResponse.json({ ok: true, message: "Deleted forever." });
      }

      return NextResponse.json({ ok: false, error: "Unknown action." }, { status: 400 });
    } catch (err) {
      console.error("dramas manage error:", err);
      return NextResponse.json(
        { ok: false, error: "Not connected yet — please try again a little later." },
        { status: 503 },
      );
    }
  } catch (err) {
    console.error("dramas manage error:", err);
    return NextResponse.json({ ok: false, error: "Something went wrong. Try again." }, { status: 500 });
  }
}

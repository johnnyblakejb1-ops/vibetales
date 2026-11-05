// ============================================================
// /api/dramas
//   GET  -> the live dramas playing on /series (public)
//   POST -> add a drama. Writers land in "pending"; the Owner
//           (with ADMIN_PASSWORD) goes live instantly.
// ============================================================
import { NextResponse } from "next/server";
import {
  createDrama,
  ensureDramas,
  listLiveDramas,
  type DramaRow,
} from "@/lib/dramas";
import { checkPassword } from "@/lib/submissions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureDramas();
    const dramas = await listLiveDramas();
    return NextResponse.json({ ok: true, dramas });
  } catch (err) {
    console.error("dramas GET error:", err);
    return NextResponse.json(
      { ok: false, error: "Dramas are not connected yet." },
      { status: 503 },
    );
  }
}

export async function POST(req: Request) {
  try {
    const data = await req.json().catch(() => ({}));

    // Honeypot — bots fill it, humans never see it.
    if (typeof data?.website === "string" && data.website.trim() !== "") {
      return NextResponse.json({ ok: true });
    }

    const title = typeof data?.title === "string" ? data.title.trim().slice(0, 120) : "";
    const description =
      typeof data?.description === "string" ? data.description.trim().slice(0, 600) : "";
    const videoUrl = typeof data?.videoUrl === "string" ? data.videoUrl.trim().slice(0, 500) : "";
    const addedBy = typeof data?.addedBy === "string" && data.addedBy.trim() !== ""
      ? data.addedBy.trim().slice(0, 60)
      : "VibeTales creator";
    const whatsapp =
      typeof data?.whatsapp === "string" && data.whatsapp.trim() !== ""
        ? data.whatsapp.trim().slice(0, 30)
        : null;

    if (title.length < 3) {
      return NextResponse.json({ ok: false, error: "Give the drama a title (3+ characters)." }, { status: 400 });
    }
    if (description.length < 10) {
      return NextResponse.json(
        { ok: false, error: "Add a short description (at least 10 characters)." },
        { status: 400 },
      );
    }
    if (!/^https?:\/\/.+/i.test(videoUrl)) {
      return NextResponse.json(
        { ok: false, error: "The video link must start with https:// — a YouTube link or a direct .mp4 link." },
        { status: 400 },
      );
    }

    const live = checkPassword(data?.ownerPassword);
    let row: DramaRow;
    try {
      await ensureDramas();
      row = await createDrama({ title, description, videoUrl, addedBy, whatsapp, live });
    } catch (err) {
      console.error("dramas POST error:", err);
      return NextResponse.json(
        { ok: false, error: "Not connected yet — please try again a little later." },
        { status: 503 },
      );
    }

    return NextResponse.json({
      ok: true,
      status: row.status,
      id: row.id,
      message: live
        ? "Live! Your drama is playing on Drama Series right now."
        : "Sent! The owner will watch it and add it to Drama Series.",
    });
  } catch (err) {
    console.error("dramas POST error:", err);
    return NextResponse.json({ ok: false, error: "Something went wrong. Try again." }, { status: 500 });
  }
}

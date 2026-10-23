// ============================================================
// POST /api/premium-story — delivers the FULL text of a premium
// story only when the reader types a valid unlock code (the same
// codes the owner sends on WhatsApp after receiving MoMo payment).
// Without a valid code the body never leaves the server.
// ============================================================
import { NextResponse } from "next/server";
import { db, dbReady, ensureTable, getPremiumById } from "@/lib/submissions";
import { site } from "@/config/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const data = await req.json().catch(() => ({}));
    const id = Number(data?.id);
    const code = String(data?.code ?? "").trim().toUpperCase();

    if (!Number.isInteger(id)) {
      return NextResponse.json({ ok: false, error: "Bad story id." }, { status: 400 });
    }

    const valid = code.length > 0 && site.unlockCodes.includes(code);
    if (!valid) {
      return NextResponse.json(
        { ok: false, error: "That code is not valid. Check the message we sent you." },
        { status: 401 },
      );
    }

    if (!dbReady()) {
      return NextResponse.json(
        { ok: false, error: "The story shelf is not connected yet. Please try again tomorrow." },
        { status: 503 },
      );
    }

    await ensureTable();
    const story = await getPremiumById(id);
    if (!story) {
      return NextResponse.json(
        { ok: false, error: "This story is not on sale (anymore)." },
        { status: 404 },
      );
    }

    return NextResponse.json({ ok: true, title: story.title, body: story.body });
  } catch (err) {
    console.error("premium story error:", err);
    return NextResponse.json(
      { ok: false, error: "Something went wrong on our side. Please try again." },
      { status: 500 },
    );
  }
}

// ============================================================
// POST /api/premium-story — delivers the FULL text of a premium
// story only when the reader is allowed to read it:
//   • they type a valid unlock code (the codes the owner sends on
//     WhatsApp after receiving MoMo payment), OR
//   • their account holds an unlock — the Owner granted this story
//     (or "everything") to their @name from the Owner Room, or a
//     code was redeemed on their account earlier.
//
// A valid code used while signed in is REMEMBERED on the account,
// so the story opens on every device the reader signs in from.
// Without permission the body never leaves the server.
// ============================================================
import { NextResponse } from "next/server";
import { authProfile, ensureSocial } from "@/lib/social";
import { dbReady, ensureTable, getPremiumById } from "@/lib/submissions";
import { codeIsValid } from "@/lib/codes";
import { ensureUnlockTables, grantUnlock, hasUnlock } from "@/lib/unlocks";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const data = await req.json().catch(() => ({}));
    const id = Number(data?.id);
    const code = String(data?.code ?? "").trim().toUpperCase();
    const username = data?.username;
    const token = data?.token;

    if (!Number.isInteger(id)) {
      return NextResponse.json({ ok: false, error: "Bad story id." }, { status: 400 });
    }

    const storyKey = `story:${id}`;
    const me = username && token ? await authProfile(username, token) : null;

    // Path 1 — a real unlock on the reader's account (Owner grant or redeemed code).
    if (me) {
      if (!dbReady()) {
        return NextResponse.json(
          { ok: false, error: "The story shelf is not connected yet. Please try again tomorrow." },
          { status: 503 },
        );
      }
      await ensureUnlockTables();
      if (await hasUnlock(me.username, storyKey)) {
        await ensureTable();
        const story = await getPremiumById(id);
        if (story) {
          return NextResponse.json({ ok: true, title: story.title, body: story.body, via: "account" });
        }
        return NextResponse.json({ ok: false, error: "This story is not on sale (anymore)." }, { status: 404 });
      }
    }

    // Path 2 — an unlock code.
    if (!codeIsValid(code)) {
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
      return NextResponse.json({ ok: false, error: "This story is not on sale (anymore)." }, { status: 404 });
    }

    // The code worked — if the reader is signed in, save the unlock on the
    // account so it follows them to every device.
    if (me) {
      try {
        await ensureSocial();
        await ensureUnlockTables();
        await grantUnlock(me.username, storyKey, "unlock code", "code");
      } catch (e) {
        console.error("grant-after-code failed:", e); // story still delivered
      }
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

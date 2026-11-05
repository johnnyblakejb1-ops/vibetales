// ============================================================
// POST /api/unlocks — the per-reader lock-and-key service.
//
// Reader-side (validated with the reader's @name + token):
//   check   { username, token }              → list of story unlocks
//   redeem  { username, token, code }        → server-validated code
//                                              unlocks EVERYTHING for
//                                              that account
//
// Owner-side (validated with ADMIN_PASSWORD):
//   grant   { password, username, seriesId, note }
//            → "this lock opens for THIS reader" — after their MoMo
//              payment. seriesId "*" means every story.
//   revoke  { password, username, seriesId }
//   list    { password }
//            → every grant, newest first
// ============================================================
import { NextResponse } from "next/server";
import { authProfile, ensureSocial, normalizeUsername, profileExists } from "@/lib/social";
import { checkPassword, dbReady } from "@/lib/submissions";
import { codeIsValid } from "@/lib/codes";
import { ensureUnlockTables, grantUnlock, listUnlocks, revokeUnlock, unlocksFor } from "@/lib/unlocks";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const data = await req.json().catch(() => ({}));
  const action = String(data?.action ?? "");

  if (!dbReady()) {
    return NextResponse.json({ ok: false, error: "Not connected yet — please try again a little later." }, { status: 503 });
  }

  try {
    await ensureSocial();
    await ensureUnlockTables();

    // ---- reader: check my unlocks ------------------------------------------
    if (action === "check") {
      const me = await authProfile(data?.username, data?.token);
      if (!me) return NextResponse.json({ ok: false, error: "Please sign in again." }, { status: 401 });
      const unlocked = await unlocksFor(me.username);
      return NextResponse.json({ ok: true, unlocked });
    }

    // ---- reader: redeem a code onto the account ------------------------------
    if (action === "redeem") {
      const me = await authProfile(data?.username, data?.token);
      if (!me) {
        return NextResponse.json(
          { ok: false, error: "Sign in (or Join free) first — the code is saved to your name.", needAuth: true },
          { status: 401 },
        );
      }
      if (!codeIsValid(data?.code)) {
        return NextResponse.json(
          { ok: false, error: "That code is not valid. Check the message we sent you." },
          { status: 401 },
        );
      }
      await grantUnlock(me.username, "*", "unlock code", "code");
      return NextResponse.json({ ok: true, unlocked: await unlocksFor(me.username) });
    }

    // ---- owner actions -------------------------------------------------------
    if (!checkPassword(data?.password)) {
      return NextResponse.json({ ok: false, error: "Wrong password." }, { status: 401 });
    }

    if (action === "grant") {
      const rawName = String(data?.username ?? "").trim();
      const seriesId = String(data?.seriesId ?? "").trim();
      const note = data?.note ? String(data.note).slice(0, 200) : null;
      if (!seriesId) {
        return NextResponse.json({ ok: false, error: "Pick which story to unlock." }, { status: 400 });
      }
      // Self-heal the name exactly like the Join form does, then make sure
      // the reader actually exists — protects against typos.
      const username = normalizeUsername(rawName);
      if (!username) {
        return NextResponse.json(
          { ok: false, error: `"${rawName}" is not a valid reader name. Names use 3–20 letters, numbers or _ (no spaces).` },
          { status: 400 },
        );
      }
      const exists = await profileExists(username);
      if (!exists) {
        return NextResponse.json(
          { ok: false, error: `No reader signed up as @${username} yet. Ask them to Join first (their @name is how the unlock finds them).` },
          { status: 404 },
        );
      }
      await grantUnlock(username, seriesId, note, "owner");
      return NextResponse.json({ ok: true, username, seriesId });
    }

    if (action === "revoke") {
      const username = String(data?.username ?? "").trim().toLowerCase();
      const seriesId = String(data?.seriesId ?? "").trim();
      if (!username || !seriesId) {
        return NextResponse.json({ ok: false, error: "Bad revoke request." }, { status: 400 });
      }
      await revokeUnlock(username, seriesId);
      return NextResponse.json({ ok: true });
    }

    if (action === "list") {
      return NextResponse.json({ ok: true, grants: await listUnlocks() });
    }

    return NextResponse.json({ ok: false, error: "Unknown action." }, { status: 400 });
  } catch (err) {
    console.error("unlocks error:", err);
    return NextResponse.json({ ok: false, error: "Something went wrong. Try again." }, { status: 500 });
  }
}

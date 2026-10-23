// ============================================================
// POST /api/auth — join VibeTales or log back in.
// Join: picks a free @name + a password. No email needed.
// The client keeps the @name + token in localStorage.
// ============================================================
import { NextResponse } from "next/server";
import { createProfile, ensureSocial, loginProfile, normalizeUsername, socialReady } from "@/lib/social";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const data = await req.json().catch(() => ({}));
    const action = data?.action === "login" ? "login" : "join";
    const username = normalizeUsername(data?.username);
    const password = typeof data?.password === "string" ? data.password : "";

    if (!username) {
      return NextResponse.json(
        { ok: false, error: "That name needs at least 3 letters or numbers. Try again?" },
        { status: 400 },
      );
    }
    if (password.length < 4 || password.length > 60) {
      return NextResponse.json(
        { ok: false, error: "Password needs at least 4 characters." },
        { status: 400 },
      );
    }

    if (!socialReady()) {
      return NextResponse.json(
        { ok: false, error: "Not connected yet — please try again a little later." },
        { status: 503 },
      );
    }

    await ensureSocial();

    if (action === "join") {
      try {
        const profile = await createProfile(username, password);
        return NextResponse.json({ ok: true, ...profile });
      } catch (err) {
        // Unique violation = name already taken.
        if (String(err).includes("duplicate key") || String(err).includes("unique")) {
          return NextResponse.json(
            { ok: false, error: "That name is taken — try another." },
            { status: 409 },
          );
        }
        throw err;
      }
    }

    const profile = await loginProfile(username, password);
    if (!profile) {
      return NextResponse.json(
        { ok: false, error: "Wrong name or password." },
        { status: 401 },
      );
    }
    return NextResponse.json({ ok: true, ...profile });
  } catch (err) {
    console.error("auth error:", err);
    return NextResponse.json({ ok: false, error: "Something went wrong. Try again." }, { status: 500 });
  }
}

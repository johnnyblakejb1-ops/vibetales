// ============================================================
// POST /api/react — like (1) or dislike (-1) anything with a target:
//   stories, jokes, comments, movies. Tapping the same again undoes it.
// GET ?target=… returns the current counts (and your own reaction).
// ============================================================
import { NextResponse } from "next/server";
import { authProfile, counts, ensureSocial, react, socialReady } from "@/lib/social";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TARGET_RE = /^[a-z0-9_-]+:[a-zA-Z0-9_-]+$/;

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const target = searchParams.get("target") ?? "";
    if (!TARGET_RE.test(target)) {
      return NextResponse.json({ ok: false, error: "Bad target." }, { status: 400 });
    }
    if (!socialReady()) return NextResponse.json({ ok: true, likes: 0, dislikes: 0, mine: 0 });
    await ensureSocial();

    const me = await authProfile(searchParams.get("username"), searchParams.get("token"));
    const c = await counts(target, me?.username ?? null);
    return NextResponse.json({ ok: true, ...c });
  } catch (err) {
    console.error("react GET error:", err);
    return NextResponse.json({ ok: true, likes: 0, dislikes: 0, mine: 0, error: "offline" });
  }
}

export async function POST(req: Request) {
  try {
    const data = await req.json().catch(() => ({}));
    const target = typeof data?.target === "string" ? data.target : "";
    const value = Number(data?.value);

    if (!TARGET_RE.test(target)) {
      return NextResponse.json({ ok: false, error: "Bad target." }, { status: 400 });
    }
    if (value !== 1 && value !== -1) {
      return NextResponse.json({ ok: false, error: "Bad reaction." }, { status: 400 });
    }

    if (!socialReady()) {
      return NextResponse.json({ ok: false, error: "Reactions are warming up. Try again soon." }, { status: 503 });
    }
    await ensureSocial();

    const profile = await authProfile(data?.username, data?.token);
    if (!profile) {
      return NextResponse.json(
        { ok: false, error: "Join VibeTales first — it takes 5 seconds.", needAuth: true },
        { status: 401 },
      );
    }

    const result = await react(target, profile.username, value);
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error("react POST error:", err);
    return NextResponse.json({ ok: false, error: "Could not save that. Try again." }, { status: 500 });
  }
}

// ============================================================
// Follow a writer.
// POST { username, token, target: "@name", action: follow|unfollow }
// GET  ?username=@name&me=&token= → follower count + am I following?
// ============================================================
import { NextResponse } from "next/server";
import {
  authProfile,
  ensureSocial,
  followedBy,
  followFacts,
  normalizeUsername,
  setFollow,
  socialReady,
} from "@/lib/social";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function cleanTarget(raw: unknown): string | null {
  const name = normalizeUsername(typeof raw === "string" && raw.startsWith("@") ? raw.slice(1) : raw);
  return name;
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const target = cleanTarget(searchParams.get("username"));
    if (!target) {
      return NextResponse.json({ ok: false, error: "Bad name." }, { status: 400 });
    }
    if (!socialReady()) {
      return NextResponse.json({ ok: true, followers: 0, isFollowing: false, exists: false });
    }
    await ensureSocial();
    const me = await authProfile(searchParams.get("me"), searchParams.get("token"));
    const facts = await followFacts(target, me?.username ?? null);
    return NextResponse.json({ ok: true, ...facts });
  } catch (err) {
    console.error("follow GET error:", err);
    return NextResponse.json({ ok: true, followers: 0, isFollowing: false, exists: false, error: "offline" });
  }
}

export async function POST(req: Request) {
  try {
    const data = await req.json().catch(() => ({}));
    const target = cleanTarget(data?.target);
    const on = data?.action !== "unfollow";

    if (!target) {
      return NextResponse.json({ ok: false, error: "Bad name." }, { status: 400 });
    }
    if (!socialReady()) {
      return NextResponse.json({ ok: false, error: "Follows are warming up. Try again soon." }, { status: 503 });
    }
    await ensureSocial();

    const profile = await authProfile(data?.username, data?.token);
    if (!profile) {
      return NextResponse.json(
        { ok: false, error: "Join VibeTales first — it takes 5 seconds.", needAuth: true },
        { status: 401 },
      );
    }
    if (profile.username === target) {
      return NextResponse.json({ ok: false, error: "You already follow yourself — that's called confidence." }, { status: 400 });
    }

    await setFollow(profile.username, target, on);
    const facts = await followFacts(target, profile.username);
    return NextResponse.json({ ok: true, ...facts });
  } catch (err) {
    console.error("follow POST error:", err);
    return NextResponse.json({ ok: false, error: "Could not save that. Try again." }, { status: 500 });
  }
}

/** Small helper endpoint behaviour: ?list=1 returns who I follow. */
export async function PUT(req: Request) {
  try {
    const data = await req.json().catch(() => ({}));
    if (!socialReady()) return NextResponse.json({ ok: true, following: [] });
    await ensureSocial();
    const profile = await authProfile(data?.username, data?.token);
    if (!profile) return NextResponse.json({ ok: false }, { status: 401 });
    const following = await followedBy(profile.username);
    return NextResponse.json({ ok: true, following });
  } catch {
    return NextResponse.json({ ok: true, following: [] });
  }
}

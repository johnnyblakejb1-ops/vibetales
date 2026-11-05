// ============================================================
// Comments — GET reads the thread for one target
//   (target looks like "story:12", "joke:j1", "movie:chiefs-last-wish")
// POST adds a comment or a reply (needs a VibeTales account).
// ============================================================
import { NextResponse } from "next/server";
import { addComment, authProfile, ensureSocial, listComments, socialReady } from "@/lib/social";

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
    if (!socialReady()) return NextResponse.json({ ok: true, comments: [] });
    await ensureSocial();
    const comments = await listComments(target);
    return NextResponse.json({ ok: true, comments });
  } catch (err) {
    console.error("comments GET error:", err);
    return NextResponse.json({ ok: true, comments: [], error: "offline" });
  }
}

export async function POST(req: Request) {
  try {
    const data = await req.json().catch(() => ({}));
    const target = typeof data?.target === "string" ? data.target : "";
    const body = typeof data?.body === "string" ? data.body.trim() : "";
    const parentId =
      data?.parentId === null || data?.parentId === undefined ? null : Number(data.parentId);

    if (!TARGET_RE.test(target)) {
      return NextResponse.json({ ok: false, error: "Bad target." }, { status: 400 });
    }
    if (body.length < 1 || body.length > 600) {
      return NextResponse.json(
        { ok: false, error: "Comments are 1–600 characters." },
        { status: 400 },
      );
    }

    if (!socialReady()) {
      return NextResponse.json({ ok: false, error: "Comments are warming up. Try again soon." }, { status: 503 });
    }
    await ensureSocial();

    const profile = await authProfile(data?.username, data?.token);
    if (!profile) {
      return NextResponse.json(
        { ok: false, error: "Join VibeTales first — it takes 5 seconds.", needAuth: true },
        { status: 401 },
      );
    }

    const comment = await addComment(target, profile.username, body, parentId);
    return NextResponse.json({ ok: true, comment });
  } catch (err) {
    console.error("comments POST error:", err);
    return NextResponse.json({ ok: false, error: "Could not post that. Try again." }, { status: 500 });
  }
}

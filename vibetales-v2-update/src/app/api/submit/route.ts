// ============================================================
// POST /api/submit — the story inbox.
// Readers send their stories here from the /write page.
// Every story lands in the database as "pending" until you
// approve it in the Owner Room (/admin).
// ============================================================
import { NextResponse } from "next/server";
import { db, dbReady, ensureTable } from "@/lib/submissions";
import { authProfile, ensureSocial } from "@/lib/social";
import { GENRES } from "@/lib/genres";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const data = await req.json().catch(() => ({}));

    // Honeypot: a hidden field real readers never fill, but spam bots do.
    if (data && data.website) {
      return NextResponse.json({ ok: true });
    }

    const title = String(data?.title ?? "").trim();
    const author = String(data?.author ?? "").trim();
    const whatsapp = String(data?.whatsapp ?? "").trim().slice(0, 30);
    const category = String(data?.category ?? "").trim().slice(0, 30);
    const genreRaw = String(data?.genre ?? "").trim().slice(0, 30);
    // Only accept genres the app actually knows — anything else is ignored.
    const genre = GENRES.some((g) => g.name === genreRaw) ? genreRaw : null;
    const body = String(data?.body ?? "").trim();

    if (title.length < 3 || title.length > 120) {
      return NextResponse.json(
        { ok: false, error: "Please give your story a title (3–120 characters)." },
        { status: 400 },
      );
    }
    if (author.length < 2 || author.length > 60) {
      return NextResponse.json(
        { ok: false, error: "Please enter the pen name readers will see." },
        { status: 400 },
      );
    }
    if (body.length < 100) {
      return NextResponse.json(
        { ok: false, error: "Your story is too short — write at least a few paragraphs (100+ characters)." },
        { status: 400 },
      );
    }
    if (body.length > 80000) {
      return NextResponse.json(
        { ok: false, error: "Your story is too long (over 80,000 characters). Split it into parts." },
        { status: 400 },
      );
    }

    if (!dbReady()) {
      return NextResponse.json(
        { ok: false, error: "The story inbox is not connected yet. Please try again tomorrow." },
        { status: 503 },
      );
    }

    await ensureTable();

    // Optional account attach — lets readers follow this writer later.
    let authorUsername: string | null = null;
    if (data?.username || data?.token) {
      try {
        await ensureSocial();
        const profile = await authProfile(data.username, data.token);
        if (profile) authorUsername = profile.username;
      } catch {
        // Social tables not ready — submit anyway without the account link.
      }
    }

    await db().query(
      `INSERT INTO submissions (title, author, whatsapp, category, genre, body, author_username)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [title, author, whatsapp, category, genre, body, authorUsername],
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("submit error:", err);
    return NextResponse.json(
      { ok: false, error: "Something went wrong on our side. Please try again." },
      { status: 500 },
    );
  }
}

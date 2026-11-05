// ============================================================
// /community — the free-story feed of the VibeTales nexus.
// Only stories the owner approved in the Owner Room appear here.
// Readers can react, comment, reply and follow the writers.
// ============================================================
import Link from "next/link";
import type { Metadata } from "next";
import { dbReady, ensureTable, listApproved } from "@/lib/submissions";
import { PageShell } from "@/components/vibetales/page-chrome";
import { CommunityCards } from "@/components/vibetales/community-cards";
import { PenLine, Users, ChevronRight, Gem, Radio } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Community Stories — VibeTales",
  description: "Stories written by VibeTales readers — new voices, fresh drama.",
};

type Story = {
  id: number;
  title: string;
  author: string;
  author_username: string | null;
  category: string | null;
  genre: string | null;
  body: string;
  createdAt: string | Date | null;
};

/** Any date-ish value -> ISO string, or "" when missing/invalid.
 *  Never throws — the card treats "" as "no date shown". */
function isoOf(v: unknown): string {
  if (typeof v === "string") return v;
  if (v instanceof Date) return isNaN(v.getTime()) ? "" : v.toISOString();
  if (v === null || v === undefined) return "";
  const d = new Date(v as string);
  return isNaN(d.getTime()) ? "" : d.toISOString();
}

async function getApprovedStories(): Promise<{
  stories: {
    id: number;
    title: string;
    author: string;
    authorUsername: string | null;
    category: string | null;
    genre: string | null;
    body: string;
    createdAt: string;
  }[];
  error: boolean;
}> {
  if (!dbReady()) return { stories: [], error: false };
  try {
    await ensureTable();
    const rows = (await listApproved()) as unknown as Story[];
    // Reshaping happens INSIDE the guard on purpose: if the database ever
    // hands us something unexpected, the page must still render.
    const cards = rows.map((s) => ({
      id: s.id,
      title: s.title,
      author: s.author,
      authorUsername: s.author_username ?? null,
      category: s.category,
      genre: s.genre ?? null,
      body: s.body,
      createdAt: isoOf(s.createdAt),
    }));
    return { stories: cards, error: false };
  } catch (err) {
    console.error("community load error:", err);
    return { stories: [], error: true };
  }
}

export default async function CommunityPage() {
  const { stories, error } = await getApprovedStories();

  const writers = new Set(stories.map((s) => s.authorUsername || s.author)).size;

  return (
    <PageShell backLabel="Back to stories">
      <div className="space-y-7">
        {/* ============ FEED MASTHEAD ============ */}
        <section className="neon-frame relative overflow-hidden rounded-3xl p-6 sm:p-8">
          <div className="grid-overlay pointer-events-none absolute inset-0 opacity-70" />
          <div className="pointer-events-none absolute -right-14 -top-16 h-52 w-52 rounded-full bg-[radial-gradient(circle,oklch(0.62_0.25_295/0.4),transparent_65%)] blur-3xl" />
          <div className="relative">
            <p className="eyebrow mb-2 flex items-center gap-2">
              <span className="live-dot" /> Open frequency — everyone can read, free
            </p>
            <h1 className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Community <span className="grad-text">stories</span>
            </h1>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
              Written by readers, picked by the VibeTales team. Like, comment, follow — the
              freshest voices on the planet land here first.
            </p>
            <div className="mt-5 grid max-w-sm grid-cols-3 gap-2">
              <div className="glass rounded-xl px-3 py-2.5">
                <p className="font-display text-lg font-bold leading-none text-violet-300 [text-shadow:0_0_16px_oklch(0.67_0.23_310/0.6)]">
                  {stories.length}
                </p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Stories</p>
              </div>
              <div className="glass rounded-xl px-3 py-2.5">
                <p className="font-display text-lg font-bold leading-none text-fuchsia-300 [text-shadow:0_0_16px_oklch(0.72_0.19_328/0.6)]">
                  {writers}
                </p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Writers</p>
              </div>
              <div className="glass rounded-xl px-3 py-2.5">
                <p className="font-display text-lg font-bold leading-none text-cyan-300 [text-shadow:0_0_16px_oklch(0.79_0.13_215/0.6)]">
                  {new Set(stories.map((s) => s.genre).filter(Boolean)).size}
                </p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Genres</p>
              </div>
            </div>
          </div>
        </section>

        {error ? (
          <div className="glass rounded-2xl p-8 text-center">
            <Radio className="mx-auto h-8 w-8 text-cyan-300/70" />
            <p className="mt-3 font-display font-bold">Signal warming up</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Community stories are warming up. Please check back in a little while.
            </p>
          </div>
        ) : (
          <CommunityCards stories={stories} />
        )}

        {/* ============ NEXT FREQUENCIES ============ */}
        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/premium-stories"
            className="glass card-neon group rounded-2xl p-5"
          >
            <span className="btn-gold flex h-11 w-11 items-center justify-center rounded-xl">
              <Gem className="h-5 w-5" />
            </span>
            <p className="mt-3.5 font-display font-bold">The Premium shelf</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Strong stories on sale at 500 FCFA — the writer gets a cut of every sale.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-amber-300">
              See what&apos;s on sale
              <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>

          <Link href="/write" className="glass card-neon group rounded-2xl p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-fuchsia-600 to-rose-600 text-white shadow-[0_0_22px_-6px_oklch(0.72_0.19_328/0.9)]">
              <PenLine className="h-5 w-5" />
            </span>
            <p className="mt-3.5 font-display font-bold">Want your story here?</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Write for VibeTales — if it&apos;s a hit, we sell it and split the money with you.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-fuchsia-300">
              Start writing
              <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        </div>
      </div>
    </PageShell>
  );
}

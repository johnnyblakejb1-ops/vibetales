// ============================================================
// /community — stories from VibeTales readers.
// Only stories the owner approved in the Owner Room appear here.
// Readers can react, comment, reply and follow the writers.
// ============================================================
import Link from "next/link";
import type { Metadata } from "next";
import { dbReady, ensureTable, listApproved } from "@/lib/submissions";
import { PageShell } from "@/components/vibetales/page-chrome";
import { CommunityCards } from "@/components/vibetales/community-cards";
import { PenLine, Users, ChevronRight, Gem } from "lucide-react";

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

  return (
    <PageShell backLabel="Back to stories">
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-rose-600">
            <Users className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Community stories</h1>
            <p className="text-sm text-muted-foreground">
              Written by readers, picked by the VibeTales team. Like, comment, follow.
            </p>
          </div>
        </div>

        {error ? (
          <div className="rounded-xl border border-border/60 bg-card p-6 text-center text-sm text-muted-foreground">
            <p>Community stories are warming up. Please check back in a little while.</p>
          </div>
        ) : (
          <CommunityCards stories={stories} />
        )}

        <Link
          href="/premium-stories"
          className="group flex items-center justify-between rounded-xl border border-purple-500/40 bg-purple-500/[0.08] p-5 transition-colors hover:bg-purple-500/[0.14]"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-purple-600 to-rose-600">
              <Gem className="h-5 w-5 text-white" />
            </span>
            <div>
              <p className="font-semibold">The Premium shelf</p>
              <p className="text-xs text-muted-foreground">
                Strong stories on sale at 500 FCFA — the writer gets a cut of every sale.
              </p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-purple-400 transition-transform group-hover:translate-x-0.5" />
        </Link>

        <Link
          href="/write"
          className="group flex items-center justify-between rounded-xl border border-amber-500/40 bg-amber-500/[0.08] p-5 transition-colors hover:bg-amber-500/[0.14]"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500 to-rose-600">
              <PenLine className="h-5 w-5 text-white" />
            </span>
            <div>
              <p className="font-semibold">Want your story here?</p>
              <p className="text-xs text-muted-foreground">
                Write for VibeTales — if it&apos;s a hit, we sell it and split the money with you.
              </p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-amber-500 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </PageShell>
  );
}

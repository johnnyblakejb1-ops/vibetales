// ============================================================
// /premium-stories — the Premium shelf.
// Stories the owner put ON SALE in the Owner Room. Readers see a
// teaser for free; the full text unlocks with a code after MoMo.
// ============================================================
import Link from "next/link";
import type { Metadata } from "next";
import { dbReady, ensureTable, listPremium } from "@/lib/submissions";
import { genreByName } from "@/lib/genres";
import { PageShell } from "@/components/vibetales/page-chrome";
import { MatureBadge } from "@/components/vibetales/mature-gate";
import { ChevronRight, Gem, Lock, PenLine } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Premium Shelf — VibeTales",
  description: "The strongest stories on VibeTales, on sale at 500 FCFA. Writers get a cut.",
};

type Story = {
  id: number;
  title: string;
  author: string;
  category: string | null;
  genre: string | null;
  body: string;
  createdAt: string | Date;
};

export default async function PremiumStoriesPage() {
  let stories: Story[] = [];
  let error = false;
  if (dbReady()) {
    try {
      await ensureTable();
      stories = (await listPremium()) as unknown as Story[];
    } catch (err) {
      console.error("premium shelf load error:", err);
      error = true;
    }
  }

  return (
    <PageShell backLabel="Back to stories">
      <div className="space-y-6">
        <div className="relative overflow-hidden rounded-3xl border border-purple-500/20 bg-white/[0.02] p-6 sm:p-8">
          <div className="pointer-events-none absolute -right-14 -top-20 h-52 w-52 rounded-full bg-[radial-gradient(circle,oklch(0.62_0.22_300/0.42),transparent_65%)] blur-3xl" />
          <div className="scanlines pointer-events-none absolute inset-0 opacity-20" />
          <div className="relative">
            <p className="eyebrow mb-2">Members only</p>
            <h1 className="flex items-center gap-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              <Gem className="h-8 w-8 text-purple-400" />
              <span className="grad-kinetic">Premium shelf</span>
            </h1>
            <p className="mt-2 max-w-lg text-sm text-muted-foreground">
              The strongest stories we found — 500 FCFA each, the writer gets a cut.
            </p>
          </div>
        </div>

        {error ? (
          <div className="glass rounded-2xl p-6 text-center text-sm text-muted-foreground">
            The premium shelf is warming up. Please check back in a little while.
          </div>
        ) : stories.length === 0 ? (
          <div className="glass rounded-3xl p-8 text-center">
            <Lock className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="mt-2 font-semibold">Nothing on sale yet</p>
            <p className="mt-2 text-sm text-muted-foreground">
              When the VibeTales team picks a story strong enough to sell, it appears here.
              Free stories live on the Community shelf.
            </p>
            <Link
              href="/community"
              className="mt-4 inline-flex h-10 items-center justify-center rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 text-sm font-semibold text-amber-500 transition-colors hover:bg-amber-500/20"
            >
              Read the free Community shelf
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {stories.map((s) => {
              const teaser =
                s.body.split("\n\n").slice(0, 2).join(" ").slice(0, 220).trim() + "…";
              const date = new Date(s.createdAt);
              const dateStr = isNaN(date.getTime())
                ? ""
                : date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
              return (
                <Link
                  key={s.id}
                  href={`/premium-stories/${s.id}`}
                  className="glass glass-top card-neon group block rounded-2xl p-5"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="text-lg font-bold">{s.title}</h2>
                    <span className="inline-flex items-center gap-1 rounded-full border border-purple-500/40 bg-purple-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-purple-400">
                      <Lock className="h-3 w-3" /> 500 FCFA
                    </span>
                  </div>
                  <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                    <span>
                      by <span className="font-medium text-foreground/80">{s.author}</span>
                      {s.category ? ` · ${s.category}` : ""}
                      {dateStr ? ` · ${dateStr}` : ""}
                    </span>
                    {s.genre ? (
                      (() => {
                        const g = genreByName(s.genre);
                        return (
                          <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${g ? g.chip : "border-border/60"}`}>
                            {g?.name ?? s.genre}
                          </span>
                        );
                      })()
                    ) : null}
                    {(s.genre === "Mature" || s.category === "Mature") && <MatureBadge />}
                  </p>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                    {teaser}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-purple-400">
                    Read the teaser &amp; unlock
                    <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        )}

        <Link
          href="/write"
          className="glass glass-top card-neon group flex items-center justify-between rounded-2xl border-amber-500/30 p-5"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 via-yellow-500 to-orange-600">
              <PenLine className="h-5 w-5 text-white" />
            </span>
            <div>
              <p className="font-semibold">Want your story on this shelf?</p>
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

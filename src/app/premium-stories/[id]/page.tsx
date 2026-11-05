// ============================================================
// /premium-stories/[id] — one story on sale.
// The server renders ONLY the teaser. The full body is delivered
// by /api/premium-story after a valid unlock code — so the paid
// text never hides in the page source.
// ============================================================
import Link from "next/link";
import type { Metadata } from "next";
import { db, dbReady, ensureTable } from "@/lib/submissions";
import { PageShell } from "@/components/vibetales/page-chrome";
import { PremiumStoryUnlock } from "@/components/vibetales/premium-story";
import { ArrowLeft, Lock } from "lucide-react";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const numId = Number(id);
  if (dbReady() && Number.isInteger(numId)) {
    try {
      await ensureTable();
      const result = await db().query(
        `SELECT title, author FROM submissions WHERE id = $1 AND status = 'premium' LIMIT 1`,
        [numId],
      );
      const row = result.rows[0] as { title: string; author: string } | undefined;
      if (row) {
        return {
          title: `${row.title} — Premium | VibeTales`,
          description: `A premium story by ${row.author} on the VibeTales shelf.`,
        };
      }
    } catch {
      // fall through to default
    }
  }
  return { title: "Premium Story | VibeTales" };
}

export default async function PremiumStoryPage({ params }: Props) {
  const { id } = await params;
  const numId = Number(id);

  let story:
    | { id: number; title: string; author: string; category: string | null; genre: string | null; body: string; createdAt: Date }
    | null = null;
  let problem: "db" | "notfound" | "badid" | null = null;

  if (!Number.isInteger(numId)) {
    problem = "badid";
  } else if (!dbReady()) {
    problem = "db";
  } else {
    try {
      await ensureTable();
      const result = await db().query(
        `SELECT id, title, author, category, genre, body, created_at FROM submissions WHERE id = $1 AND status = 'premium' LIMIT 1`,
        [numId],
      );
      const row = result.rows[0] as
        | { id: number; title: string; author: string; category: string | null; genre: string | null; body: string; created_at: Date }
        | undefined;
      if (row) {
        story = { ...row, createdAt: row.created_at };
      } else {
        problem = "notfound";
      }
    } catch (err) {
      console.error("premium story load error:", err);
      problem = "db";
    }
  }

  if (problem) {
    return (
      <PageShell backLabel="Back to stories">
        <div className="rounded-xl border border-border/60 bg-card p-8 text-center">
          <Lock className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-2 font-semibold">
            {problem === "notfound"
              ? "This story is not on sale (anymore)."
              : "The premium shelf is warming up."}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {problem === "notfound"
              ? "It may have moved to the free Community shelf."
              : "Please check back in a little while."}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Link
              href="/premium-stories"
              className="inline-flex h-10 items-center rounded-xl border border-purple-500/40 bg-purple-500/10 px-4 text-sm font-semibold text-purple-400 hover:bg-purple-500/20"
            >
              Back to the shelf
            </Link>
            <Link
              href="/community"
              className="inline-flex h-10 items-center rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 text-sm font-semibold text-amber-500 hover:bg-amber-500/20"
            >
              Free Community stories
            </Link>
          </div>
        </div>
      </PageShell>
    );
  }

  const paragraphs = story!.body.split("\n\n");
  const teaser = paragraphs.slice(0, 2).join("\n\n");
  const date = new Date(story!.createdAt);
  const dateStr = isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  return (
    <PageShell backLabel="Back to stories">
      <article className="mx-auto max-w-2xl">
        <Link
          href="/premium-stories"
          className="mb-5 flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Premium shelf
        </Link>

        <header className="space-y-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-purple-500/40 bg-purple-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-purple-400">
            <Lock className="h-3 w-3" /> Premium · 500 FCFA
          </span>
          <h1 className="text-2xl font-bold leading-tight sm:text-3xl">{story!.title}</h1>
          <p className="text-sm text-muted-foreground">
            by <span className="font-medium text-foreground/80">{story!.author}</span>
            {story!.category ? ` · ${story!.category}` : ""}
            {dateStr ? ` · ${dateStr}` : ""}
          </p>
        </header>

        <p className="mt-6 whitespace-pre-line font-serif text-[15.5px] leading-7 text-foreground/90">
          {teaser}
        </p>
        <p className="mt-3 text-right font-serif text-[15.5px] leading-7 text-muted-foreground/40">
          …
        </p>

        <PremiumStoryUnlock
          id={story!.id}
          title={story!.title}
          author={story!.author}
          mature={story!.genre === "Mature" || story!.category === "Mature"}
        />
      </article>
    </PageShell>
  );
}

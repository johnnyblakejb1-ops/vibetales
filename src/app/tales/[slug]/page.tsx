import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowLeft,
  BookHeart,
  Clock,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { getTale, taleNeighbors, tales } from "@/lib/tales";
import { StorySignal } from "@/components/vibetales/story-signal";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return tales.map((t) => ({ slug: t.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const tale = getTale(slug);
  if (!tale) return {};
  return {
    title: `${tale.title} — VibeTales Sweet Tales`,
    description: `${tale.blurb} By ${tale.author}. Free to read on VibeTales.`,
  };
}

export default async function TalePage({ params }: Params) {
  const { slug } = await params;
  const tale = getTale(slug);
  if (!tale) notFound();
  const { prev, next } = taleNeighbors(slug);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <StorySignal kind="tale" title={tale.title} tags={tale.tags} />
      <div className="mx-auto w-full max-w-3xl px-4 pb-24 pt-8">
        <Link
          href="/tales"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Alice&apos;s shelf
        </Link>

        {/* story header */}
        <header className="mt-6 rounded-3xl border border-white/[0.09] bg-gradient-to-br from-amber-500/[0.10] via-rose-500/[0.08] to-transparent p-6 sm:p-8">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-rose-600">
              <BookHeart className="h-4.5 w-4.5 text-white" />
            </span>
            <p className="eyebrow">Sweet Tales · public domain</p>
          </div>
          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            {tale.title}
          </h1>
          <p className="mt-1.5 text-sm font-semibold text-amber-400/90">by {tale.author}</p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-white/[0.04] px-3 py-1">
              <Clock className="h-3.5 w-3.5" /> {tale.minutes} min read
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-white/[0.04] px-3 py-1">
              via {tale.source}
            </span>
          </div>
        </header>

        {/* the tale */}
        <article className="mt-8 space-y-5">
          {tale.paragraphs.map((p, i) => (
            <p
              key={i}
              className="text-[15px] leading-[1.85] text-foreground/85"
            >
              {p}
            </p>
          ))}
        </article>

        {/* attribution */}
        <p className="mt-10 rounded-2xl border border-dashed border-border/60 p-4 text-center text-xs leading-relaxed text-muted-foreground">
          From the public domain, via{" "}
          <a
            href={tale.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 font-semibold text-amber-300 hover:underline"
          >
            {tale.source}
            <ExternalLink className="h-3 w-3" />
          </a>
          . Lovingly placed on VibeTales by Alice.
        </p>

        {/* prev / next */}
        <nav className="mt-8 grid gap-3 sm:grid-cols-2" aria-label="More sweet tales">
          {prev ? (
            <Link
              href={`/tales/${prev.slug}`}
              className="glass glass-top card-neon group rounded-2xl p-4"
            >
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-muted-foreground">
                <ChevronLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
                Previous tale
              </span>
              <span className="mt-1 block truncate font-display text-sm font-bold">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              href={`/tales/${next.slug}`}
              className="glass glass-top card-neon group rounded-2xl p-4 sm:text-right"
            >
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300 sm:justify-end">
                Next tale
                <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </span>
              <span className="mt-1 block truncate font-display text-sm font-bold">{next.title}</span>
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </div>
    </div>
  );
}

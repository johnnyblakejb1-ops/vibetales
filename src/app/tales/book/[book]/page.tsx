import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowLeft,
  BookHeart,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { books, bookNeighbors, fmtMinutes, getBookMeta } from "@/lib/books";
import { loadBook } from "@/lib/book-content";
import { StorySignal } from "@/components/vibetales/story-signal";
import { StoryCover } from "@/components/vibetales/story-cover";

type Params = { params: Promise<{ book: string }> };

export function generateStaticParams() {
  return books.map((b) => ({ book: b.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { book } = await params;
  const meta = getBookMeta(book);
  if (!meta) return {};
  return {
    title: `${meta.title} — VibeTales Library`,
    description: `${meta.blurb} By ${meta.author}. The full book, free to read on VibeTales.`,
  };
}

export default async function BookPage({ params }: Params) {
  const { book } = await params;
  const meta = getBookMeta(book);
  const full = loadBook(book);
  if (!meta || !full) notFound();
  const { prev, next } = bookNeighbors(book);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <StorySignal kind="book" title={full.title} genre={full.genre} tags={full.tags} />
      <div className="mx-auto w-full max-w-5xl px-4 pb-24 pt-8">
        <Link
          href="/tales"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Alice&apos;s shelf
        </Link>

        {/* book header */}
        <header className="mt-6 overflow-hidden rounded-3xl border border-white/[0.09] bg-gradient-to-br from-amber-500/[0.12] via-rose-500/[0.08] to-transparent p-6 sm:p-9">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-rose-600">
              <BookHeart className="h-4.5 w-4.5 text-white" />
            </span>
            <p className="eyebrow">The Library · free to read</p>
            <span className="ml-auto hidden items-center gap-1 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300 sm:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5" /> Public domain
            </span>
          </div>
          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            {full.title}
          </h1>
          <div className="mt-6 flex flex-col gap-6 sm:flex-row">
            <div className="mx-auto shrink-0 sm:mx-0">
              <StoryCover
                book={full}
                className="h-[270px] w-[180px] rounded-xl shadow-[0_18px_55px_rgba(0,0,0,.5)]"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-amber-400/90">
                by {full.author} · {full.year}
              </p>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {full.blurb}
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-white/[0.04] px-3 py-1">
                  <Layers className="h-3.5 w-3.5" /> {full.chapters.length} chapters
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-white/[0.04] px-3 py-1">
                  <Clock className="h-3.5 w-3.5" /> {fmtMinutes(full.minutes)} to read the whole book
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-white/[0.04] px-3 py-1">
                  {full.words.toLocaleString()} words
                </span>
                {full.lang === "fr" && (
                  <span className="inline-flex items-center rounded-full border border-fuchsia-400/30 bg-fuchsia-500/10 px-3 py-1 text-xs font-bold text-fuchsia-300">
                    En français
                  </span>
                )}
                {full.mature && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/40 bg-gradient-to-r from-rose-600/20 to-orange-500/20 px-3 py-1 text-xs font-bold text-rose-200">
                    18+ · mature
                  </span>
                )}
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {full.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-0.5 text-[11px] font-semibold text-foreground/70"
                  >
                    {t}
                  </span>
                ))}
              </div>
              <Link
                href={`/tales/book/${full.slug}/1`}
                className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-rose-600 px-5 py-2.5 text-sm font-bold text-white transition-transform hover:scale-[1.02]"
              >
                Start Chapter 1 <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </header>

        {/* chapter list */}
        <section className="mt-10">
          <p className="eyebrow">Chapters</p>
          <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight">
            Read {full.title} free online
          </h2>
          <div className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {full.chapters.map((ch) => (
              <Link
                key={ch.n}
                href={`/tales/book/${full.slug}/${ch.n}`}
                className="glass group flex items-baseline justify-between gap-3 rounded-xl p-4 transition-colors hover:border-amber-400/30"
              >
                <span className="min-w-0">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    {ch.n} of {full.chapters.length}
                  </span>
                  <span className="block truncate font-display text-sm font-bold tracking-tight transition-colors group-hover:text-amber-300">
                    {ch.title}
                  </span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 text-[10px] text-muted-foreground">
                  <Clock className="h-3 w-3" /> {ch.minutes} min
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* attribution */}
        <p className="mt-10 rounded-2xl border border-dashed border-border/60 p-4 text-center text-xs leading-relaxed text-muted-foreground">
          From the public domain, via{" "}
          <a
            href={full.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 font-semibold text-amber-300 hover:underline"
          >
            {full.source}
            <ExternalLink className="h-3 w-3" />
          </a>
          . Hunted and placed on VibeTales by Alice — free for every reader, forever.
        </p>

        {/* prev / next book */}
        <nav className="mt-8 grid gap-3 sm:grid-cols-2" aria-label="More books">
          {prev ? (
            <Link
              href={`/tales/book/${prev.slug}`}
              className="glass glass-top card-neon group rounded-2xl p-4"
            >
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-muted-foreground">
                <ChevronLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
                Previous book
              </span>
              <span className="mt-1 block truncate font-display text-sm font-bold">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              href={`/tales/book/${next.slug}`}
              className="glass glass-top card-neon group rounded-2xl p-4 sm:text-right"
            >
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300 sm:justify-end">
                Next book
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

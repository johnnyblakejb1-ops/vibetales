import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Library,
} from "lucide-react";
import { books, fmtMinutes, getBookMeta } from "@/lib/books";
import { loadBook } from "@/lib/book-content";
import { StorySignal } from "@/components/vibetales/story-signal";
import { StoryCover } from "@/components/vibetales/story-cover";

type Params = { params: Promise<{ book: string; chapter: string }> };

export function generateStaticParams() {
  return books.flatMap((b) => {
    const full = loadBook(b.slug);
    return (full?.chapters ?? []).map((ch) => ({ book: b.slug, chapter: String(ch.n) }));
  });
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { book, chapter } = await params;
  const meta = getBookMeta(book);
  const full = loadBook(book);
  const ch = full?.chapters.find((c) => c.n === Number(chapter));
  if (!meta || !full || !ch) return {};
  return {
    title: `${full.title} — ${ch.title} | VibeTales Library`,
    description: `Read ${full.title} by ${full.author}, ${ch.title}, free on VibeTales.`,
  };
}

export default async function ChapterPage({ params }: Params) {
  const { book, chapter } = await params;
  const full = loadBook(book);
  const n = Number(chapter);
  if (!full || !Number.isInteger(n) || n < 1 || n > full.chapters.length) notFound();
  const ch = full.chapters[n - 1];
  const prevCh = n > 1 ? full.chapters[n - 2] : null;
  const nextCh = n < full.chapters.length ? full.chapters[n] : null;

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <StorySignal kind="book" title={`${full.title} — ${ch.title}`} genre={full.genre} tags={full.tags} />
      <div className="mx-auto w-full max-w-3xl px-4 pb-24 pt-8">
        <Link
          href={`/tales/book/${full.slug}`}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> {full.title}
        </Link>

        {/* chapter header */}
        <header className="mt-6 rounded-3xl border border-white/[0.09] bg-gradient-to-br from-amber-500/[0.10] via-rose-500/[0.08] to-transparent p-6 sm:p-8">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-rose-600">
              <Library className="h-4.5 w-4.5 text-white" />
            </span>
            <p className="eyebrow">
              The Library · chapter {n} of {full.chapters.length}
            </p>
          </div>
          <div className="mt-5 flex gap-4">
            <div className="shrink-0">
              <StoryCover
                book={full}
                className="h-[110px] w-[73px] rounded-md shadow-[0_8px_28px_rgba(0,0,0,.45)] sm:h-[132px] sm:w-[88px]"
              />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                {ch.title}
              </h1>
              <p className="mt-1 text-sm font-semibold text-amber-400/90">
                {full.title} · by {full.author}
              </p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-white/[0.04] px-3 py-1">
                  <Clock className="h-3.5 w-3.5" /> {ch.minutes} min
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-white/[0.04] px-3 py-1">
                  {fmtMinutes(full.minutes)} in the whole book
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* the chapter */}
        <article className="mt-8 space-y-5">
          {ch.paragraphs.map((p, i) => (
            <p key={i} className="text-[15px] leading-[1.85] text-foreground/85">
              {p}
            </p>
          ))}
        </article>

        {/* attribution */}
        <p className="mt-10 rounded-2xl border border-dashed border-border/60 p-4 text-center text-xs leading-relaxed text-muted-foreground">
          {full.title} is in the public domain, via{" "}
          <a
            href={full.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 font-semibold text-amber-300 hover:underline"
          >
            {full.source}
            <ExternalLink className="h-3 w-3" />
          </a>
          . Free to read on VibeTales, placed by Alice.
        </p>

        {/* prev / next chapter */}
        <nav className="mt-8 grid gap-3 sm:grid-cols-2" aria-label="Chapters">
          {prevCh ? (
            <Link
              href={`/tales/book/${full.slug}/${prevCh.n}`}
              className="glass glass-top card-neon group rounded-2xl p-4"
            >
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-muted-foreground">
                <ChevronLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
                Previous chapter
              </span>
              <span className="mt-1 block truncate font-display text-sm font-bold">
                {prevCh.title}
              </span>
            </Link>
          ) : (
            <span />
          )}
          {nextCh ? (
            <Link
              href={`/tales/book/${full.slug}/${nextCh.n}`}
              className="glass glass-top card-neon group rounded-2xl p-4 sm:text-right"
            >
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300 sm:justify-end">
                Next chapter
                <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </span>
              <span className="mt-1 block truncate font-display text-sm font-bold">
                {nextCh.title}
              </span>
            </Link>
          ) : (
            <Link
              href={`/tales/book/${full.slug}`}
              className="glass glass-top card-neon group rounded-2xl p-4 sm:text-right"
            >
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300 sm:justify-end">
                The end
                <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </span>
              <span className="mt-1 block truncate font-display text-sm font-bold">
                Back to all chapters
              </span>
            </Link>
          )}
        </nav>
      </div>
    </div>
  );
}

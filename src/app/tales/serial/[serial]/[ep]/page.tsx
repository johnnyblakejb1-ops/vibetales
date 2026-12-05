import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowLeft,
  BookHeart,
  ChevronLeft,
  ChevronRight,
  Clock,
  MoonStar,
} from "lucide-react";
import {
  episodeNeighbors,
  getEpisode,
  getSerial,
  serials,
  clock,
} from "@/lib/serials";
import { StorySignal } from "@/components/vibetales/story-signal";

type Params = { params: Promise<{ serial: string; ep: string }> };

export function generateStaticParams() {
  const out: { serial: string; ep: string }[] = [];
  for (const s of serials) {
    for (const e of s.episodes) out.push({ serial: s.slug, ep: e.slug });
  }
  return out;
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { serial, ep } = await params;
  const s = getSerial(serial);
  const e = getEpisode(serial, ep);
  if (!s || !e) return {};
  return {
    title: `${s.title} — Episode ${e.n}: ${e.title} — VibeTales Tales`,
    description: `Episode ${e.n} of ${s.title}. ${s.hook}`,
  };
}

export default async function EpisodePage({ params }: Params) {
  const { serial, ep } = await params;
  const s = getSerial(serial);
  const e = getEpisode(serial, ep);
  if (!s || !e) notFound();
  const { prev, next } = episodeNeighbors(serial, ep);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <StorySignal
        kind="serial-episode"
        title={e ? `${s.title} — ${e.title}` : s.title}
        genre={s.genre}
        tags={s.tags}
      />
      <div className="mx-auto w-full max-w-3xl px-4 pb-24 pt-8">
        <Link
          href={`/tales/serial/${s.slug}`}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> {s.title} — all episodes
        </Link>

        {/* episode header */}
        <header className="mt-6 rounded-3xl border border-white/[0.09] bg-gradient-to-br from-amber-500/[0.10] via-rose-500/[0.08] to-transparent p-6 sm:p-8">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-rose-600">
              <BookHeart className="h-4.5 w-4.5 text-white" />
            </span>
            <p className="eyebrow">
              Tales · {s.genre} · Episode {e.n} of {s.episodes.length}
            </p>
          </div>
          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            {e.title}
          </h1>
          <Link
            href={`/tales/serial/${s.slug}`}
            className="mt-1.5 inline-block text-sm font-semibold text-amber-400/90 hover:underline"
          >
            {s.title} — by {s.author}
          </Link>
          <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-white/[0.04] px-3 py-1">
              <Clock className="h-3.5 w-3.5" /> {e.minutes} min read
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-white/[0.04] px-3 py-1">
              {e.words.toLocaleString()} words
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-red-400/25 bg-red-500/10 px-3 py-1">
              <MoonStar className="h-3.5 w-3.5 text-red-400" /> Ends on a cliffhanger
            </span>
          </div>
        </header>

        {/* the episode */}
        <article className="mt-8 space-y-5">
          {e.paragraphs.map((p, i) => (
            <p key={i} className="text-[15px] leading-[1.85] text-foreground/85">
              {p}
            </p>
          ))}
        </article>

        {/* the cut — cliffhanger + next episode */}
        <div className="mt-10 overflow-hidden rounded-3xl border border-red-400/20 bg-gradient-to-br from-red-500/[0.10] via-rose-500/[0.06] to-transparent p-6 sm:p-8">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-500/15">
              <MoonStar className="h-4 w-4 text-red-400" />
            </span>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-red-300">
              The cut — where it stops
            </p>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-foreground/80">{e.cliffhanger}</p>

          {next ? (
            <Link
              href={`/tales/serial/${s.slug}/${next.slug}`}
              className="group mt-6 flex items-center justify-between gap-4 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-5 transition-all hover:bg-amber-500/[0.16]"
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                  Next episode — one tap
                </p>
                <p className="mt-1 font-display text-lg font-extrabold tracking-tight">
                  Episode {next.n}: {next.title}
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" /> {next.minutes} min · {next.words.toLocaleString()}{" "}
                  words
                </p>
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-rose-600 text-white shadow-[0_0_24px_-6px_oklch(0.78_0.16_60/0.9)] transition-transform group-hover:scale-110">
                <ChevronRight className="h-5 w-5" />
              </span>
            </Link>
          ) : (
            <div className="mt-6 rounded-2xl border border-amber-400/25 bg-amber-500/[0.08] p-5">
              <p className="font-display text-lg font-extrabold tracking-tight">
                You reached the latest episode — the desk is writing the next one.
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {s.status === "Ongoing"
                  ? "Follow the shelf — new episodes land here first."
                  : "This serial is complete. Start another world from the shelf."}
              </p>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs">
            {prev ? (
              <Link
                href={`/tales/serial/${s.slug}/${prev.slug}`}
                className="inline-flex items-center gap-1 font-bold text-muted-foreground transition-colors hover:text-foreground"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Episode {prev.n}: {prev.title}
              </Link>
            ) : (
              <span />
            )}
            <span className="text-muted-foreground">
              {clock(s.minutes)} in this serial · {s.episodes.length} episodes
            </span>
          </div>
        </div>

        {/* more worlds */}
        <div className="mt-8 rounded-2xl border border-dashed border-border/60 p-5 text-center text-sm text-muted-foreground">
          Still awake?{" "}
          <Link href="/tales" className="font-semibold text-amber-300 hover:underline">
            Pick another world on the shelf
          </Link>{" "}
          — sweet, scary, funny, thriller, fantasy.
        </div>
      </div>
    </div>
  );
}

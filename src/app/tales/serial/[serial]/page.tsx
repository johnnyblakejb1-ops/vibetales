import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowLeft,
  BookHeart,
  ChevronRight,
  Clock,
  Hourglass,
  Layers,
  MoonStar,
  Quote,
} from "lucide-react";
import { getSerial, serials, clock } from "@/lib/serials";
import { StorySignal } from "@/components/vibetales/story-signal";

type Params = { params: Promise<{ serial: string }> };

export function generateStaticParams() {
  return serials.map((s) => ({ serial: s.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { serial } = await params;
  const s = getSerial(serial);
  if (!s) return {};
  return {
    title: `${s.title} — VibeTales Tales`,
    description: `${s.blurb}`,
  };
}

const GENRE_ICON: Record<string, string> = {
  Romance: "bg-rose-500",
  Scary: "bg-red-600",
  Funny: "bg-yellow-500",
  Thriller: "bg-orange-600",
  Fantasy: "bg-fuchsia-600",
  Mystery: "bg-violet-600",
};

export default async function SerialPage({ params }: Params) {
  const { serial } = await params;
  const s = getSerial(serial);
  if (!s) notFound();

  const iconCls = GENRE_ICON[s.genre] ?? "bg-amber-500";

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <StorySignal kind="serial" title={s.title} genre={s.genre} tags={s.tags} />
      <div className="mx-auto w-full max-w-3xl px-4 pb-24 pt-8">
        <Link
          href="/tales"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> All tales
        </Link>

        {/* serial header */}
        <header className="mt-6 rounded-3xl border border-white/[0.09] bg-gradient-to-br from-amber-500/[0.10] via-rose-500/[0.08] to-transparent p-6 sm:p-8">
          <div className="flex items-center gap-2">
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconCls}`}
            >
              <BookHeart className="h-4.5 w-4.5 text-white" />
            </span>
            <p className="eyebrow">
              Tales · {s.genre} · by {s.author}
            </p>
          </div>
          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            {s.title}
          </h1>
          <p className="mt-2 text-sm font-semibold text-foreground/85">{s.hook}</p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.blurb}</p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-white/[0.04] px-3 py-1">
              <Layers className="h-3.5 w-3.5" /> {s.episodes.length} episodes
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-border/60 bg-white/[0.04] px-3 py-1">
              <Clock className="h-3.5 w-3.5" /> {clock(s.minutes)} total
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/25 bg-amber-500/10 px-3 py-1">
              <Hourglass className="h-3.5 w-3.5 text-amber-400" /> {s.status}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-red-400/25 bg-red-500/10 px-3 py-1">
              <MoonStar className="h-3.5 w-3.5 text-red-400" /> Cliffhanger endings
            </span>
          </div>
        </header>

        {/* episode list — the binge ladder */}
        <section className="mt-8">
          <p className="eyebrow">Read in order</p>
          <h2 className="mt-1 font-display text-xl font-extrabold tracking-tight">Episodes</h2>
          <div className="mt-4 space-y-3">
            {s.episodes.map((e) => (
              <Link
                key={e.slug}
                href={`/tales/serial/${s.slug}/${e.slug}`}
                className="glass glass-top card-neon group relative block overflow-hidden rounded-2xl p-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 font-display text-sm font-bold text-amber-300">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/15 text-xs font-extrabold">
                      {e.n}
                    </span>
                    Episode {e.n}
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" /> {e.minutes} min · {e.words.toLocaleString()}{" "}
                    words
                  </span>
                </div>
                <h3 className="mt-2 font-display text-lg font-extrabold tracking-tight transition-colors group-hover:text-amber-300">
                  {e.title}
                </h3>
                <div className="mt-2 flex items-start gap-2 rounded-xl border border-red-400/15 bg-red-500/[0.06] p-3">
                  <MoonStar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    <span className="font-bold text-red-300">Ends on:</span> {e.cliffhanger}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-end gap-1 text-[11px] font-bold text-amber-300">
                  Read episode
                  <ChevronRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* promise */}
        <div className="mt-8 rounded-2xl border border-dashed border-border/60 p-5 text-center text-sm leading-relaxed text-muted-foreground">
          <Quote className="mx-auto h-4 w-4 text-amber-400" />
          <p className="mt-2">
            Every episode ends on a cliffhanger and the next one is one tap away. VibeTales is the
            house — <span className="font-semibold text-foreground/80">binge responsibly</span>.
          </p>
        </div>
      </div>
    </div>
  );
}

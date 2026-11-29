"use client";

// ============================================================
// DRAMA SERIES watch page client — pick an episode, it plays
// right here through the official embed. Episode strip below,
// "Next episode" one tap away. No exit anywhere.
// ============================================================
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, ListVideo, Play, Share2 } from "lucide-react";
import { otherSeries, type Series } from "@/lib/yt-series";

export function SeriesPlayer({ show }: { show: Series }) {
  const [at, setAt] = useState(0);
  const [copied, setCopied] = useState(false);
  const ep = show.episodes[Math.min(at, show.episodes.length - 1)];

  async function share() {
    const url = typeof window !== "undefined" ? window.location.href : "";
    const text = `${show.title} — watch the full series free on VibeTales`;
    try {
      if (navigator.share) {
        await navigator.share({ title: text, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* user cancelled */
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-28 pt-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <Link
          href="/series"
          className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Drama Series
        </Link>
        <button
          onClick={share}
          className="flex h-9 items-center gap-1.5 rounded-full border border-violet-500/40 bg-violet-500/10 px-3 text-xs font-bold text-violet-200 transition-all hover:border-violet-400/70 hover:bg-violet-500/20"
        >
          {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Share2 className="h-4 w-4" />}
          {copied ? "Link copied!" : "Share"}
        </button>
      </div>

      {/* the stage */}
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black shadow-[0_24px_70px_-24px_oklch(0.5_0.2_315/0.65)]">
        <div className="relative aspect-video w-full">
          <iframe
            key={ep.videoId}
            src={`https://www.youtube-nocookie.com/embed/${ep.videoId}?autoplay=1&rel=0&playsinline=1`}
            title={ep.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 h-full w-full"
          />
        </div>
      </div>

      {/* meta + next */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">{show.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Episode {at + 1} of {show.episodes.length} · from {show.studio}&apos;s official channel — playing right here, no exit.
          </p>
        </div>
        {at < show.episodes.length - 1 && (
          <button
            onClick={() => setAt((v) => Math.min(v + 1, show.episodes.length - 1))}
            className="flex h-10 shrink-0 items-center gap-2 rounded-full bg-violet-600 px-4 text-sm font-bold text-white transition-all hover:bg-violet-500"
          >
            <Play className="h-4 w-4" /> Next episode
          </button>
        )}
      </div>

      {/* episode strip */}
      <section className="mt-8">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">
          <ListVideo className="h-4 w-4" /> Episodes
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {show.episodes.map((e, i) => (
            <button
              key={e.videoId}
              onClick={() => setAt(i)}
              className={`group overflow-hidden rounded-xl border text-left transition-all ${
                i === at
                  ? "border-violet-400/70 bg-violet-500/10"
                  : "border-white/[0.08] bg-white/[0.03] hover:border-violet-400/40"
              }`}
            >
              <div className="relative aspect-video overflow-hidden bg-black">
                <div
                  aria-hidden
                  className="absolute inset-0 scale-110 blur-lg saturate-[1.3]"
                  style={{ backgroundImage: `url(${e.thumb})`, backgroundSize: "cover" }}
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={e.thumb}
                  alt={`Episode ${i + 1} cover`}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                <span className="absolute bottom-1.5 left-2 rounded bg-black/70 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white/90">
                  EP {i + 1}
                </span>
              </div>
              <p className="line-clamp-2 px-2.5 py-2 text-[11.5px] font-semibold leading-tight text-foreground/90">
                {e.title}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* other shows */}
      <section className="mt-10">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">More series to binge</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {otherSeries(show, 8).map((s) => (
            <Link
              key={s.playlistId}
              href={`/series/${s.playlistId}`}
              className="group overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.03] transition-all hover:border-violet-400/40"
            >
              <div className="relative aspect-video overflow-hidden bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.thumb} alt={`${s.title} cover`} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 to-transparent" />
                <span className="absolute bottom-1.5 left-2 rounded bg-black/60 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white/90">
                  {s.episodes.length} eps · {s.studio}
                </span>
              </div>
              <p className="line-clamp-2 px-2.5 py-2 text-[11.5px] font-semibold leading-tight text-foreground/90">
                {s.title}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

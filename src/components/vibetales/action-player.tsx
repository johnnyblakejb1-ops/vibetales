"use client";

// ============================================================
// HOLLYWOOD & ACTION watch page client — full movies from the
// licensed free-movie distributors (Popcornflix, FilmRise,
// Shout! Studios). Official embed in-app, visitors never leave.
// ============================================================
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Share2, Zap } from "lucide-react";
import { moreFromGenre, otherGenres, type ActionMovie } from "@/lib/action";

function MovieRail({ title, items }: { title: string; items: ActionMovie[] }) {
  if (items.length === 0) return null;
  return (
    <section className="mt-10">
      <h2 className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">{title}</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {items.map((m) => (
          <Link
            key={m.videoId}
            href={`/movies/a/${m.videoId}`}
            className="group overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.03] transition-all hover:border-cyan-400/40"
          >
            <div className="relative aspect-video overflow-hidden bg-black">
              <div
                aria-hidden
                className="absolute inset-0 scale-110 blur-lg saturate-[1.3]"
                style={{ backgroundImage: `url(${m.thumb})`, backgroundSize: "cover" }}
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={m.thumb}
                alt={`${m.title} cover`}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              <span className="absolute bottom-1.5 left-2 rounded bg-black/60 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white/90">
                {m.genre}
              </span>
            </div>
            <p className="line-clamp-2 px-2.5 py-2 text-[11.5px] font-semibold leading-tight text-foreground/90">
              {m.title}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function ActionPlayer({ movie }: { movie: ActionMovie }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = typeof window !== "undefined" ? window.location.href : "";
    const text = `${movie.title} — full movie, free on VibeTales`;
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
          href="/movies"
          className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Movies
        </Link>
        <button
          onClick={share}
          className="flex h-9 items-center gap-1.5 rounded-full border border-cyan-500/40 bg-cyan-500/10 px-3 text-xs font-bold text-cyan-200 transition-all hover:border-cyan-400/70 hover:bg-cyan-500/20"
        >
          {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Share2 className="h-4 w-4" />}
          {copied ? "Link copied!" : "Share"}
        </button>
      </div>

      {/* the stage */}
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black shadow-[0_24px_70px_-24px_oklch(0.5_0.15_230/0.6)]">
        <div className="relative aspect-video w-full">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${movie.videoId}?autoplay=1&rel=0&playsinline=1`}
            title={movie.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 h-full w-full"
          />
        </div>
      </div>

      {/* meta */}
      <div className="mt-5 flex flex-col gap-2">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1 className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">{movie.title}</h1>
          {movie.year != null && <span className="text-sm text-muted-foreground">{movie.year}</span>}
          <span className="rounded-full border border-cyan-400/40 bg-cyan-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-200">
            {movie.genre}
          </span>
        </div>
        {movie.cast && (
          <p className="text-sm text-muted-foreground">
            Starring <span className="text-foreground/80">{movie.cast}</span>
          </p>
        )}
        <p className="mt-1 flex items-center gap-1.5 text-[11px] text-muted-foreground/70">
          <Zap className="h-3.5 w-3.5" />
          Licensed full movie from {movie.studio}&apos;s official channel — streamed right here, free, no app, no exit.
        </p>
      </div>

      <MovieRail title={`More ${movie.genre}`} items={moreFromGenre(movie, 10)} />
      <MovieRail title="Fresh from other genres" items={otherGenres(movie, 10)} />
    </div>
  );
}

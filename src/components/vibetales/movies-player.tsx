"use client";

// ============================================================
// CINEMA watch page client — a honest 16:9 cinema stage.
// · HTML5 video straight from the public-domain stream
// · Resume where you stopped (device-local, like the fit pref)
// · Native share sheet + clipboard fallback
// · "More classics" rail underneath
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Clock, Landmark, RotateCcw, Share2, Sparkles } from "lucide-react";
import {
  dropResume,
  fmtClock,
  fmtRuntime,
  relatedMovies,
  savedPosition,
  savePosition,
  type Movie,
} from "@/lib/movies";
import { DownloadButton } from "@/components/vibetales/download-button";

function MovieRail({ title, items }: { title: string; items: Movie[] }) {
  if (items.length === 0) return null;
  return (
    <section className="mt-10">
      <h2 className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">{title}</h2>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {items.map((m) => (
          <Link
            key={m.slug}
            href={`/movies/${m.slug}`}
            className="group overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.03] transition-all hover:border-violet-400/40"
          >
            <div className="relative aspect-[2/3] overflow-hidden">
              <div
                aria-hidden
                className="absolute inset-0 scale-110 blur-lg saturate-[1.3]"
                style={{ backgroundImage: `url(${m.thumb})`, backgroundSize: "cover" }}
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={m.thumb}
                alt={`${m.title} poster`}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              <span className="absolute bottom-1.5 left-2 text-[10px] font-bold text-white/90">{m.year}</span>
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

export function MoviesPlayer({ movie }: { movie: Movie }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const lastSaved = useRef(0);
  const [at, setAt] = useState(0);
  const [askResume, setAskResume] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const saved = savedPosition(movie.slug);
    if (saved > 30) setAskResume(true);
  }, [movie.slug]);

  const onTimeUpdate = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    setAt(v.currentTime);
    if (v.currentTime - lastSaved.current > 5) {
      lastSaved.current = v.currentTime;
      savePosition(movie.slug, v.currentTime, v.duration || 0);
    }
  }, [movie.slug]);

  const onEnded = useCallback(() => {
    savePosition(movie.slug, 0, 1);
    dropResume(movie.slug);
    setAskResume(false);
  }, [movie.slug]);

  // flush position on tab-out / unmount
  useEffect(() => {
    const flush = () => {
      const v = videoRef.current;
      if (v && v.currentTime > 5) savePosition(movie.slug, v.currentTime, v.duration || 0);
    };
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [movie.slug]);

  async function share() {
    const url = typeof window !== "undefined" ? window.location.href : "";
    const text = `${movie.title} (${movie.year}) — watch free on VibeTales`;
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

  function startOver() {
    const v = videoRef.current;
    if (!v) return;
    dropResume(movie.slug);
    v.currentTime = 0;
    setAskResume(false);
    void v.play().catch(() => {});
  }

  function resume() {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = savedPosition(movie.slug);
    setAskResume(false);
    void v.play().catch(() => {});
  }

  const related = relatedMovies(movie, 12);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-28 pt-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <Link
          href="/movies"
          className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Cinema
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/genie"
            aria-label="Ask the Genie"
            className="flex h-9 items-center gap-1.5 rounded-full border border-fuchsia-500/40 bg-fuchsia-500/10 px-3 text-xs font-bold text-fuchsia-200 transition-all hover:border-fuchsia-400/70 hover:bg-fuchsia-500/20"
          >
            <Sparkles className="h-4 w-4" />
            Genie
          </Link>
          <button
            onClick={share}
            className="flex h-9 items-center gap-1.5 rounded-full border border-violet-500/40 bg-violet-500/10 px-3 text-xs font-bold text-violet-200 transition-all hover:border-violet-400/70 hover:bg-violet-500/20"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Share2 className="h-4 w-4" />}
            {copied ? "Link copied!" : "Share"}
          </button>
        </div>
      </div>

      {/* the stage */}
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black shadow-[0_24px_70px_-24px_oklch(0.5_0.2_315/0.65)]">
        <div className="relative aspect-video w-full">
          <video
            ref={videoRef}
            src={movie.stream}
            poster={movie.thumb}
            controls
            playsInline
            preload="metadata"
            className="absolute inset-0 h-full w-full bg-black object-contain"
            onTimeUpdate={onTimeUpdate}
            onEnded={onEnded}
          />
          {askResume && (
            <div className="absolute inset-x-0 bottom-16 z-10 mx-auto flex w-fit items-center gap-3 rounded-full border border-white/15 bg-black/85 px-4 py-2.5 backdrop-blur-xl">
              <Clock className="h-4 w-4 text-violet-300" />
              <p className="text-xs text-white/85">
                Resume from <b>{fmtClock(savedPosition(movie.slug))}</b>?
              </p>
              <button
                onClick={resume}
                className="rounded-full bg-violet-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-violet-500"
              >
                Resume
              </button>
              <button
                onClick={startOver}
                className="flex items-center gap-1 rounded-full border border-white/20 px-3 py-1.5 text-[11px] font-bold text-white/85 hover:bg-white/10"
              >
                <RotateCcw className="h-3 w-3" /> Start over
              </button>
            </div>
          )}
        </div>
      </div>

      {/* meta */}
      <div className="mt-5 flex flex-col gap-2">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1 className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">{movie.title}</h1>
          <span className="text-sm text-muted-foreground">{movie.year}</span>
          {movie.runtimeMin != null && movie.runtimeMin > 0 && (
            <span className="text-sm text-muted-foreground">· {fmtRuntime(movie.runtimeMin)}</span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {movie.genres.map((g) => (
            <span key={g} className="rounded-full bg-violet-500/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-violet-300">
              {g}
            </span>
          ))}
        </div>
        {movie.desc && <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted-foreground">{movie.desc}</p>}
        <p className="mt-1 flex items-center gap-1.5 text-[11px] text-muted-foreground/70">
          <Landmark className="h-3.5 w-3.5" />
          Public-domain classic, preserved by the Internet Archive — free and legal to watch, forever.
        </p>
        <DownloadButton movie={movie} />
      </div>

      <MovieRail title="More classics" items={related} />
    </div>
  );
}

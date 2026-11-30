"use client";

// ============================================================
// OLD-SCHOOL CLASSICS watch page client — the golden-era vault.
// Same discipline as Nollywood: official YouTube embed in-app,
// visitors never leave. 16:9 cinema stage + share + rails.
// ============================================================
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Share2, Youtube } from "lucide-react";
import { moreFromGroup, otherGroups, type ClassicMovie } from "@/lib/classics";

function ClassicRail({ title, items }: { title: string; items: ClassicMovie[] }) {
  if (items.length === 0) return null;
  return (
    <section className="mt-10">
      <h2 className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">{title}</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {items.map((m) => (
          <Link
            key={m.videoId}
            href={`/classics/${m.videoId}`}
            className="group overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.03] transition-all hover:border-fuchsia-400/40"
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
                {m.group}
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

export function ClassicsPlayer({ movie }: { movie: ClassicMovie }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = typeof window !== "undefined" ? window.location.href : "";
    const text = `${movie.title} — old-school Nigerian classic, free on VibeTales`;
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
          href="/classics"
          className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Classics
        </Link>
        <button
          onClick={share}
          className="flex h-9 items-center gap-1.5 rounded-full border border-fuchsia-500/40 bg-fuchsia-500/10 px-3 text-xs font-bold text-fuchsia-200 transition-all hover:border-fuchsia-400/70 hover:bg-fuchsia-500/20"
        >
          {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Share2 className="h-4 w-4" />}
          {copied ? "Link copied!" : "Share"}
        </button>
      </div>

      {/* the stage */}
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black shadow-[0_24px_70px_-24px_oklch(0.5_0.2_340/0.65)]">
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
          <span className="rounded-full border border-fuchsia-500/30 bg-fuchsia-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-fuchsia-300">
            {movie.group}
          </span>
        </div>
        {movie.cast && (
          <p className="text-sm text-muted-foreground">
            With <span className="text-foreground/80">{movie.cast}</span>
          </p>
        )}
        <p className="mt-1 flex items-center gap-1.5 text-[11px] text-muted-foreground/70">
          <Youtube className="h-3.5 w-3.5" />
          Full movie from {movie.studio} — streamed right here, no app, no exit.
        </p>
      </div>

      <ClassicRail title={`More from ${movie.group}`} items={moreFromGroup(movie, 10)} />
      <ClassicRail title="More from the old-school vault" items={otherGroups(movie, 10)} />
    </div>
  );
}

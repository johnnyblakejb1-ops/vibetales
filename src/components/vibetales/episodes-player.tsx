"use client";

// ============================================================
// FREE EPISODES watch page client — the studios' own YouTube
// uploads, played through the official embed right here.
// · Vertical 9:16 stage (these dramas are born vertical)
// · Native share sheet + clipboard fallback
// · "More from the studio" rail underneath
// ============================================================
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Share2, Youtube } from "lucide-react";
import { moreFromStudio, otherStudios, type Episode } from "@/lib/studio-episodes";

function EpisodeRail({ title, items }: { title: string; items: Episode[] }) {
  if (items.length === 0) return null;
  return (
    <section className="mt-10">
      <h2 className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">{title}</h2>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {items.map((e) => (
          <Link
            key={e.videoId}
            href={`/episodes/${e.videoId}`}
            className="group overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.03] transition-all hover:border-violet-400/40"
          >
            <div className="relative aspect-[9/16] overflow-hidden bg-black">
              <div
                aria-hidden
                className="absolute inset-0 scale-110 blur-lg saturate-[1.3]"
                style={{ backgroundImage: `url(${e.thumb})`, backgroundSize: "cover" }}
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={e.thumb}
                alt={`${e.title} cover`}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              <span className="absolute bottom-1.5 left-2 rounded bg-black/60 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white/90">
                {e.studio}
              </span>
            </div>
            <p className="line-clamp-2 px-2.5 py-2 text-[11.5px] font-semibold leading-tight text-foreground/90">
              {e.title}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function EpisodesPlayer({ ep }: { ep: Episode }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = typeof window !== "undefined" ? window.location.href : "";
    const text = `${ep.title} — full episode free on VibeTales`;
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
          href="/episodes"
          className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Free Episodes
        </Link>
        <button
          onClick={share}
          className="flex h-9 items-center gap-1.5 rounded-full border border-violet-500/40 bg-violet-500/10 px-3 text-xs font-bold text-violet-200 transition-all hover:border-violet-400/70 hover:bg-violet-500/20"
        >
          {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Share2 className="h-4 w-4" />}
          {copied ? "Link copied!" : "Share"}
        </button>
      </div>

      {/* the stage — vertical dramas live in a 9:16 frame */}
      <div className="relative mx-auto w-full max-w-[430px] overflow-hidden rounded-2xl border border-white/10 bg-black shadow-[0_24px_70px_-24px_oklch(0.5_0.2_315/0.65)]">
        <div className="relative aspect-[9/16] w-full">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${ep.videoId}?autoplay=1&rel=0&playsinline=1`}
            title={ep.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 h-full w-full"
          />
        </div>
      </div>

      {/* meta */}
      <div className="mt-5 flex flex-col gap-2">
        <h1 className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">{ep.title}</h1>
        <p className="mt-1 flex items-center gap-1.5 text-[11px] text-muted-foreground/70">
          <Youtube className="h-3.5 w-3.5" />
          Full episode from {ep.studio}&apos;s own official channel — streamed right here, no app, no exit.
        </p>
      </div>

      <EpisodeRail title={`More from ${ep.studio}`} items={moreFromStudio(ep, 12)} />
      <EpisodeRail title="Fresh drops on other studios" items={otherStudios(ep, 12)} />
    </div>
  );
}

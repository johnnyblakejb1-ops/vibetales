// ============================================================
// /series — Drama Series: multi-episode shows from the verified
// official channels. Seasons, "Part 1/2" runs, actor collections,
// AI mini-series — all playing in-app via the official embed.
// ============================================================
import type { Metadata } from "next";
import Link from "next/link";
import { Clapperboard } from "lucide-react";
import { series } from "@/lib/yt-series";
import { BottomNav } from "@/components/vibetales/shell";

export const metadata: Metadata = {
  title: "Drama Series — Full Seasons & Multi-Episode Shows | VibeTales",
  description:
    "Binge full drama series on VibeTales — complete seasons, multi-part Nollywood stories, actor collections and AI mini-series, playing right here. Free, no sign-up, no exit.",
};

export default function SeriesPage() {
  return (
    <main className="min-h-dvh bg-background">
      <div className="mx-auto w-full max-w-6xl px-4 pb-28 pt-8">
        <header className="mb-8">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.25em] text-violet-400">
            <Clapperboard className="h-4 w-4" /> Drama Series
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
            Full series, episode by episode
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {series.length} shows from the official channels — complete seasons, multi-part
            stories and actor collections. Pick one, play episode 1, and the rest is one tap away.
          </p>
        </header>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {series.map((s) => (
            <Link
              key={s.playlistId}
              href={`/series/${s.playlistId}`}
              className="group overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.03] transition-all hover:border-violet-400/40"
            >
              <div className="relative aspect-video overflow-hidden bg-black">
                <div
                  aria-hidden
                  className="absolute inset-0 scale-110 blur-lg saturate-[1.3]"
                  style={{ backgroundImage: `url(${s.thumb})`, backgroundSize: "cover" }}
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={s.thumb}
                  alt={`${s.title} cover`}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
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
      </div>
      <BottomNav />
    </main>
  );
}

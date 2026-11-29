// ============================================================
// /episodes — Free Episodes: full dramas from the studios'
// own official YouTube channels, played inside VibeTales.
// 100% licensed (studio uploads + official embed), zero ads
// of our own, and the visitor never leaves the site.
// ============================================================
import type { Metadata } from "next";
import Link from "next/link";
import { Youtube } from "lucide-react";
import { studios, type Episode } from "@/lib/studio-episodes";
import { BottomNav } from "@/components/vibetales/shell";

export const metadata: Metadata = {
  title: "Free Episodes — Studio Dramas | VibeTales",
  description:
    "Full drama episodes straight from the official DramaBox, ReelShort, ShortMax and GoodShort channels — newest drops, playing right here on VibeTales. Free, no sign-up.",
};

function EpisodeCard({ e }: { e: Episode }) {
  return (
    <Link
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
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
        <span className="absolute bottom-1.5 left-2 rounded bg-black/60 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white/90">
          {e.studio}
        </span>
        <span className="absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-violet-600/90 text-white shadow-lg">
            <Youtube className="h-5 w-5" />
          </span>
        </span>
      </div>
      <p className="line-clamp-2 px-2.5 py-2 text-[11.5px] font-semibold leading-tight text-foreground/90">
        {e.title}
      </p>
    </Link>
  );
}

export default function EpisodesPage() {
  const total = studios.reduce((n, s) => n + s.items.length, 0);
  return (
    <main className="min-h-dvh bg-background">
      <div className="mx-auto w-full max-w-6xl px-4 pb-28 pt-8">
        <header className="mb-8">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.25em] text-violet-400">
            <Youtube className="h-4 w-4" /> Free Episodes
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
            Full episodes, straight from the studios
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {total} full dramas from the official {studios.map((s) => s.studio).join(", ")}{" "}
            channels — the studios uploaded these themselves, and they play right here on VibeTales.
            No ads, no sign-up, no exit.
          </p>
        </header>

        {studios.map((s) => (
          <section key={s.studio} className="mb-10">
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">
                {s.studio}
              </h2>
              <span className="text-[11px] text-muted-foreground/70">{s.items.length} drops</span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {s.items.map((e) => (
                <EpisodeCard key={e.videoId} e={e} />
              ))}
            </div>
          </section>
        ))}
      </div>
      <BottomNav />
    </main>
  );
}

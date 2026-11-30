// ============================================================
// /movies — VibeTales Movies.
// · Nollywood first: full Nigerian movies from the industry's
//   own YouTube release channels, official embed, played in-app.
// · Cinema Classics archive stays underneath (public domain).
// ============================================================
import type { Metadata } from "next";
import Link from "next/link";
import { Clapperboard, Youtube } from "lucide-react";
import { MoviesBrowse } from "@/components/vibetales/movies-browse";
import { BottomNav } from "@/components/vibetales/shell";
import { nollywood, nollywoodChannels } from "@/lib/nollywood";

export const metadata: Metadata = {
  title: "Movies — Nollywood + Free Full Movies | VibeTales",
  description:
    "Full Nigerian movies from the official Nollywood release channels — new 2025/2026 hits streaming right here, free, no sign-up. Plus the old-school classics vault and the classic cinema archive.",
  openGraph: {
    title: "VibeTales Movies — Nollywood hits + classics, all free",
    description: "Full Nigerian movies from the official channels, plus the classic cinema archive.",
    siteName: "VibeTales",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

function NollyCard({ videoId, title, studio, thumb }: { videoId: string; title: string; studio: string; thumb: string }) {
  return (
    <Link
      href={`/movies/n/${videoId}`}
      className="group overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.03] transition-all hover:border-violet-400/40"
    >
      <div className="relative aspect-video overflow-hidden bg-black">
        <div
          aria-hidden
          className="absolute inset-0 scale-110 blur-lg saturate-[1.3]"
          style={{ backgroundImage: `url(${thumb})`, backgroundSize: "cover" }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={thumb}
          alt={`${title} cover`}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
        <span className="absolute bottom-1.5 left-2 rounded bg-black/60 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white/90">
          {studio}
        </span>
        <span className="absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-violet-600/90 text-white shadow-lg">
            <Youtube className="h-5 w-5" />
          </span>
        </span>
      </div>
      <p className="line-clamp-2 px-2.5 py-2 text-[11.5px] font-semibold leading-tight text-foreground/90">
        {title}
      </p>
    </Link>
  );
}

export default function MoviesPage() {
  return (
    <main className="min-h-dvh bg-background">
      <div className="mx-auto w-full max-w-6xl px-4 pb-28 pt-8">
        <header className="mb-8">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.25em] text-violet-400">
            <Youtube className="h-4 w-4" /> Nollywood
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
            Full Nigerian movies, free
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {nollywood.length} complete films from the official Nollywood release channels —
            the newest 2025/2026 hits, playing right here on VibeTales. No ads, no sign-up, no exit.
          </p>
        </header>

        <Link
          href="/classics"
          className="group mb-10 flex items-center gap-4 rounded-2xl border border-fuchsia-500/30 bg-fuchsia-500/[0.07] p-4 transition-all hover:border-fuchsia-400/60 hover:bg-fuchsia-500/[0.12]"
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-fuchsia-600/20 text-fuchsia-300">
            <Clapperboard className="h-5 w-5" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-extrabold text-foreground">
              Old-School Vault — witchcraft, Dragon Lord &amp; the legends
            </span>
            <span className="block text-xs text-muted-foreground">
              Kanayo O Kanayo, Pete &amp; Yul Edochie, Mama G, Aki &amp; Pawpaw, Mr Ibu, Isakaba — the movies that raised us, all free.
            </span>
          </span>
          <span className="ml-auto shrink-0 rounded-full border border-fuchsia-500/40 bg-fuchsia-500/10 px-3 py-1.5 text-[11px] font-bold text-fuchsia-200">
            Open Classics
          </span>
        </Link>

        {nollywoodChannels.map((ch) => (
          <section key={ch.studio} className="mb-10">
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">
                {ch.studio}
              </h2>
              <span className="text-[11px] text-muted-foreground/70">{ch.items.length} movies</span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {ch.items.map((m) => (
                <NollyCard key={m.videoId} videoId={m.videoId} title={m.title} studio={m.studio} thumb={m.thumb} />
              ))}
            </div>
          </section>
        ))}

        <div className="my-10 flex items-center gap-4">
          <span className="h-px flex-1 bg-white/[0.07]" />
          <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-muted-foreground/60">
            Cinema Classics archive — the golden oldies
          </span>
          <span className="h-px flex-1 bg-white/[0.07]" />
        </div>

        <MoviesBrowse />
      </div>
      <BottomNav />
    </main>
  );
}

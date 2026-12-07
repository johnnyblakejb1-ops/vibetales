// ============================================================
// /movies — VibeTales Movies. EVERYTHING video lives here now:
// · Drama Series — complete shows (moved in from the old series
//   page, which is now the auto-playing witchcraft feed)
// · Nollywood first: full Nigerian movies from the industry's
//   own YouTube release channels — WITH SEARCH
// · Cinema Classics archive underneath (public domain)
// ============================================================
import type { Metadata } from "next";
import Link from "next/link";
import { Clapperboard, Heart, Languages, Youtube } from "lucide-react";
import { MoviesBrowse } from "@/components/vibetales/movies-browse";
import { ActionBrowse } from "@/components/vibetales/action-browse";
import { NollywoodBrowse } from "@/components/vibetales/nollywood-browse";
import { BottomNav } from "@/components/vibetales/shell";
import { nollywood, nollywoodChannels } from "@/lib/nollywood";
import { actionMovies, actionGenres } from "@/lib/action";
import { series } from "@/lib/yt-series";

export const metadata: Metadata = {
  title: "Movies — Nollywood + Hollywood Action + Full Series | VibeTales",
  description:
    "Full Nigerian movies from the official Nollywood release channels, licensed Hollywood action & thrillers, complete drama series and the old-school classics vault — streaming right here, free, no sign-up. Search everything.",
  openGraph: {
    title: "VibeTales Movies — Nollywood, Hollywood action, series + classics, all free",
    description:
      "Full Nigerian movies from the official channels, licensed Hollywood action, complete drama series and the classic cinema archive. Search everything.",
    siteName: "VibeTales",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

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
          <Link
            href="/genie"
            className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-fuchsia-400/40 bg-fuchsia-500/10 px-3.5 py-1.5 text-[11px] font-bold text-fuchsia-300 transition-all hover:bg-fuchsia-500/20"
          >
            🧞 Genie Dancer — search every vault at once
          </Link>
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

        {/* -------- French vault + Cameroon vault cards -------- */}
        <div className="mb-10 grid gap-3 sm:grid-cols-2">
          <Link
            href="/movies/french"
            className="group flex items-center gap-4 rounded-2xl border border-blue-500/30 bg-blue-500/[0.07] p-4 transition-all hover:border-blue-400/60 hover:bg-blue-500/[0.12]"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-600/20 text-blue-300">
              <Languages className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-extrabold text-foreground">
                Nollywood en français — film complet
              </span>
              <span className="block text-xs text-muted-foreground">
                Dubbed in French by the studios&apos; own French channels — plus an FR button on every player.
              </span>
            </span>
            <span className="ml-auto shrink-0 rounded-full border border-blue-500/40 bg-blue-500/10 px-3 py-1.5 text-[11px] font-bold text-blue-200">
              En français
            </span>
          </Link>
          <Link
            href="/movies/cameroon"
            className="group flex items-center gap-4 rounded-2xl border border-rose-500/30 bg-rose-500/[0.07] p-4 transition-all hover:border-rose-400/60 hover:bg-rose-500/[0.12]"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-rose-600/20 text-rose-300">
              <Heart className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-extrabold text-foreground">
                Cameroon — Top Romance, the 237 scene
              </span>
              <span className="block text-xs text-muted-foreground">
                Full films from the 237 studios&apos; own channels — love stories up top, full wall below.
              </span>
            </span>
            <span className="ml-auto shrink-0 rounded-full border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-[11px] font-bold text-rose-200">
              Open Cameroon
            </span>
          </Link>
        </div>

        {/* -------- complete shows — moved in from Drama Series -------- */}
        <section id="shows" className="mb-12 scroll-mt-24">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">
              Drama Series — complete shows
            </h2>
            <span className="text-[11px] text-muted-foreground/70">
              {series.length} shows · {series.reduce((n, s) => n + s.episodes.length, 0)} episodes
            </span>
          </div>
          <p className="mb-4 max-w-2xl text-xs leading-relaxed text-muted-foreground/80">
            Multi-part stories, seasons and actor collections — every episode plays right here.
            Want the auto-playing witchcraft feed instead?{" "}
            <Link href="/series" className="text-fuchsia-300 underline underline-offset-2">
              Open the Drama Series vault
            </Link>
            .
          </p>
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
        </section>

        {/* -------- Nollywood wall — now with search -------- */}
        <div className="my-10 flex items-center gap-4">
          <span className="h-px flex-1 bg-white/[0.07]" />
          <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-muted-foreground/60">
            Nollywood — newest full movies
          </span>
          <span className="h-px flex-1 bg-white/[0.07]" />
        </div>

        <NollywoodBrowse
          nollywood={nollywood}
          channels={nollywoodChannels}
          extra={actionMovies.map((m) => ({
            videoId: m.videoId,
            title: m.title,
            cast: m.cast,
            studio: m.studio,
            thumb: m.thumb,
            href: `/movies/a/${m.videoId}`,
          }))}
        />

        {/* -------- Hollywood & Action — licensed free-movie distributors -------- */}
        <div className="my-10 flex items-center gap-4">
          <span className="h-px flex-1 bg-white/[0.07]" />
          <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-muted-foreground/60">
            Hollywood &amp; Action — licensed free full movies
          </span>
          <span className="h-px flex-1 bg-white/[0.07]" />
        </div>

        <section id="action" className="mb-12 scroll-mt-20">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">
              Action, thrillers &amp; sci-fi — the Netflix-style shelf
            </h2>
            <span className="text-[11px] text-muted-foreground/70">{actionMovies.length} movies</span>
          </div>
          <p className="mb-4 max-w-2xl text-xs leading-relaxed text-muted-foreground/80">
            Full movies from the licensed free-movie services — Popcornflix, FilmRise, Maverick,
            Umbrella, BayView, Movie Central, AsianCrush, RetroCrush, Wu Tang Collection, Midnight
            Pulp, Film Detective, Shout! Studios, Vision Films — the same people who run the
            free-movie apps on Smart TVs. Legal, free, played right here.
          </p>
          <ActionBrowse movies={actionMovies} genres={actionGenres} />
        </section>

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

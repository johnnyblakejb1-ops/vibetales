"use client";

// ============================================================
// CINEMA browse — the movie-poster wall.
// · Spotlight shelf up top (the big classics)
// · Continue-watching rail (device-local, honest "resume")
// · Genre chips + live search over the verified catalog
// Every card is a verified public-domain film — legal forever.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Clapperboard, Film, Flame, Play, RotateCcw, Search, SearchX } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  fmtClock,
  fmtRuntime,
  movieBySlug,
  movieGenres,
  movies,
  moviesByGenre,
  readResume,
  spotlightMovies,
  type Movie,
} from "@/lib/movies";

function MovieCard({ m, at }: { m: Movie; at?: number }) {
  return (
    <Link
      href={`/movies/${m.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.03] transition-all duration-300 hover:-translate-y-1 hover:border-violet-400/40 hover:shadow-[0_16px_44px_-16px_oklch(0.67_0.26_315/0.55)] outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden">
        {/* blurred double-up hides the low-res archive thumbs behind a mood */}
        <div
          aria-hidden
          className="absolute inset-0 scale-110 blur-xl saturate-[1.3]"
          style={{ backgroundImage: `url(${m.thumb})`, backgroundSize: "cover", backgroundPosition: "center" }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={m.thumb}
          alt={`${m.title} poster`}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/25" />
        <span className="absolute left-2 top-2 rounded-full border border-white/15 bg-black/55 px-2 py-0.5 text-[10px] font-bold tracking-wide text-white/90 backdrop-blur">
          {m.year}
        </span>
        {at != null && at > 30 && (
          <span className="absolute right-2 top-2 rounded-full bg-violet-600/90 px-2 py-0.5 text-[10px] font-bold text-white shadow">
            {fmtClock(at)}
          </span>
        )}
        {m.runtimeMin != null && m.runtimeMin > 0 && (
          <span className="absolute bottom-2 right-2 rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold text-white/85 backdrop-blur">
            {fmtRuntime(m.runtimeMin)}
          </span>
        )}
        <span className="absolute bottom-2 left-2 flex h-9 w-9 items-center justify-center rounded-full bg-violet-600/90 opacity-0 shadow-[0_0_20px_-2px_oklch(0.67_0.26_315/0.9)] transition-all duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
          <Play className="h-4 w-4 fill-white text-white" />
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <p className="line-clamp-2 text-[13px] font-bold leading-snug text-foreground">{m.title}</p>
        <div className="mt-auto flex flex-wrap items-center gap-1">
          {m.genres.slice(0, 2).map((g) => (
            <span key={g} className="rounded-full bg-violet-500/10 px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-wider text-violet-300">
              {g}
            </span>
          ))}
          <span className="ml-auto text-[9px] uppercase tracking-[0.14em] text-muted-foreground/70">Free</span>
        </div>
      </div>
    </Link>
  );
}

export function MoviesBrowse() {
  const [genre, setGenre] = useState<string>("");
  const [q, setQ] = useState("");
  const [resume, setResume] = useState<{ m: Movie; at: number }[]>([]);

  useEffect(() => {
    setResume(
      readResume()
        .map((r) => ({ m: movieBySlug(r.slug), at: r.at }))
        .filter((x): x is { m: Movie; at: number } => Boolean(x.m)),
    );
  }, []);

  const genres = useMemo(() => movieGenres(), []);
  const spot = useMemo(() => spotlightMovies(), []);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let base = genre ? moviesByGenre(genre) : movies;
    if (needle) base = base.filter((m) => (m.title + " " + m.genres.join(" ")).toLowerCase().includes(needle));
    return base;
  }, [genre, q]);

  return (
    <div className="space-y-8">
      {/* hero */}
      <header className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-br from-violet-600/[0.16] via-fuchsia-500/[0.08] to-cyan-500/[0.12] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-14 h-56 w-56 rounded-full bg-violet-500/20 blur-3xl" />
        <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.3em] text-violet-300">
          <Film className="h-4 w-4" /> VibeTales Cinema
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
          Real movies. Real blockbusters.{" "}
          <span className="grad-text">All free, all legal.</span>
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Full-length classic films — horror, noir, sci-fi, westerns, comedy — streamed straight to you.
          Every title is public domain, so they live here forever. No ads, no sign-up, no catch.
        </p>
      </header>

      {/* continue watching */}
      {resume.length > 0 && (
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">
            <RotateCcw className="h-4 w-4 text-cyan-300" /> Continue watching
          </h2>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {resume.slice(0, 6).map(({ m, at }) => (
              <MovieCard key={m.slug} m={m} at={at} />
            ))}
          </div>
        </section>
      )}

      {/* spotlight */}
      {genre === "" && !q.trim() && (
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">
            <Flame className="h-4 w-4 text-fuchsia-400" /> The classics everyone knows
          </h2>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {spot.slice(0, 12).map((m) => (
              <MovieCard key={m.slug} m={m} />
            ))}
          </div>
        </section>
      )}

      {/* search + chips */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <h2 className="flex shrink-0 items-center gap-2 text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">
            <Clapperboard className="h-4 w-4 text-violet-300" /> Full library
            <span className="font-mono text-[10px] tracking-normal normal-case opacity-70">({list.length})</span>
          </h2>
          <label className="relative ml-auto w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search movies…"
              className="h-10 w-full rounded-full border border-white/10 bg-white/[0.04] pl-9 pr-4 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-violet-400/60"
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setGenre("")}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all",
              genre === ""
                ? "border-violet-400/50 bg-violet-500/15 text-foreground shadow-[0_0_18px_-6px_oklch(0.67_0.26_315/0.8)]"
                : "border-white/10 bg-white/[0.03] text-muted-foreground hover:border-violet-400/30 hover:text-foreground",
            )}
          >
            All genres
          </button>
          {genres.map((g) => (
            <button
              key={g}
              onClick={() => setGenre(g)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all",
                genre === g
                  ? "border-violet-400/50 bg-violet-500/15 text-foreground shadow-[0_0_18px_-6px_oklch(0.67_0.26_315/0.8)]"
                  : "border-white/10 bg-white/[0.03] text-muted-foreground hover:border-violet-400/30 hover:text-foreground",
              )}
            >
              {g}
            </button>
          ))}
        </div>

        {list.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.02] py-16 text-center">
            {movies.length === 0 ? (
              <>
                <Film className="h-8 w-8 text-violet-300/60" />
                <p className="text-sm text-muted-foreground">
                  The cinema catalog is being verified right now — refresh in a few minutes.
                </p>
              </>
            ) : (
              <>
                <SearchX className="h-8 w-8 text-muted-foreground/60" />
                <p className="text-sm text-muted-foreground">
                  Nothing matches “{q.trim()}”{genre ? ` in ${genre}` : ""}.
                </p>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 min-[420px]:grid-cols-3 sm:grid-cols-4 lg:grid-cols-6">
            {list.map((m) => (
              <MovieCard key={m.slug} m={m} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

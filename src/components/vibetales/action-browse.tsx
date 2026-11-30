"use client";

// ============================================================
// ACTION BROWSE — the Hollywood & Action wall. Genre chips +
// progressive grid (36 at a time): hundreds of verified full
// movies from licensed free-movie distributors (Popcornflix,
// FilmRise, Maverick, Umbrella, BayView, Movie Central,
// AsianCrush, RetroCrush, Wu Tang Collection, Midnight Pulp,
// Film Detective, Shout! Studios, Vision Films). Legal, free,
// played right here through the official embed.
// ============================================================
import { useMemo, useState } from "react";
import Link from "next/link";
import { Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ActionMovie } from "@/lib/action";

function ActionCard({ m }: { m: ActionMovie }) {
  return (
    <Link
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
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
        <span className="absolute bottom-1.5 left-2 flex items-center gap-1">
          <span className="rounded bg-black/60 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white/90">
            {m.genre}
          </span>
          <span className="rounded bg-cyan-500/80 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
            {m.studio}
          </span>
        </span>
        <span className="absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-cyan-600/90 text-white shadow-lg">
            <Zap className="h-5 w-5" />
          </span>
        </span>
      </div>
      <p className="line-clamp-2 px-2.5 py-2 text-[11.5px] font-semibold leading-tight text-foreground/90">
        {m.title}
        {m.year != null && <span className="ml-1 text-muted-foreground">({m.year})</span>}
      </p>
    </Link>
  );
}

export function ActionBrowse({
  movies,
  genres,
}: {
  movies: ActionMovie[];
  genres: Array<{ genre: string; items: ActionMovie[] }>;
}) {
  const [active, setActive] = useState("All");
  const [limit, setLimit] = useState(36);

  const ordered = useMemo(
    () => [...genres].sort((a, b) => b.items.length - a.items.length),
    [genres],
  );
  const list = useMemo(
    () => (active === "All" ? movies : ordered.find((g) => g.genre === active)?.items ?? []),
    [active, movies, ordered],
  );
  const visible = list.slice(0, limit);

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-1.5">
        {["All", ...ordered.map((g) => g.genre)].map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => {
              setActive(g);
              setLimit(36);
            }}
            className={cn(
              "rounded-full border px-3 py-1 text-[11px] font-semibold transition-all",
              active === g
                ? "border-cyan-400/60 bg-cyan-500/15 text-cyan-300"
                : "border-white/[0.08] bg-white/[0.03] text-muted-foreground hover:border-cyan-400/30 hover:text-foreground",
            )}
          >
            {g}
            {g !== "All" && (
              <span className="ml-1 text-[9px] font-bold text-muted-foreground/60">
                {ordered.find((x) => x.genre === g)?.items.length}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {visible.map((m) => (
          <ActionCard key={m.videoId} m={m} />
        ))}
      </div>

      {list.length > limit && (
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={() => setLimit((n) => n + 36)}
            className="rounded-full border border-cyan-400/40 bg-cyan-500/10 px-5 py-2 text-xs font-bold text-cyan-300 transition-all hover:bg-cyan-500/20"
          >
            Load more — {list.length - limit} left
          </button>
        </div>
      )}
    </div>
  );
}

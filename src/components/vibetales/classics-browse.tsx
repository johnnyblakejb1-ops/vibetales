"use client";

// ============================================================
// CLASSICS BROWSE — the old-school vault with live search.
// Type a name ("Isakaba", "Kanayo", "vampire", "Mama G") and the
// vault filters as you type; group chips narrow it further.
// ============================================================
import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, SearchX, Youtube } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ClassicMovie } from "@/lib/classics";

export function ClassicCard({ videoId, title, studio, thumb }: { videoId: string; title: string; studio: string; thumb: string }) {
  return (
    <Link
      href={`/classics/${videoId}`}
      className="group overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.03] transition-all hover:border-fuchsia-400/40"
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
          <span className="grid h-11 w-11 place-items-center rounded-full bg-fuchsia-600/90 text-white shadow-lg">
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

export function ClassicsBrowse({
  classics,
  groups,
}: {
  classics: ClassicMovie[];
  groups: Array<{ group: string; items: ClassicMovie[] }>;
}) {
  const [q, setQ] = useState("");
  const [group, setGroup] = useState<string>("ALL");

  const query = q.trim().toLowerCase();

  const results = useMemo(() => {
    let pool = classics;
    if (group !== "ALL") pool = pool.filter((m) => m.group === group);
    if (!query) return pool;
    return pool.filter((m) =>
      [m.title, m.cast, m.group, m.studio].join(" ").toLowerCase().includes(query),
    );
  }, [classics, group, query]);

  const searching = query.length > 0 || group !== "ALL";

  return (
    <div>
      {/* search + group chips */}
      <div className="mb-6 space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search the vault — try “Isakaba”, “Kanayo”, “vampire”, “Mama G”, “Mr Ibu”…"
            className="w-full rounded-full border border-white/[0.1] bg-white/[0.04] py-3 pl-11 pr-10 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none transition-colors focus:border-fuchsia-400/50 focus:bg-white/[0.06]"
            aria-label="Search old-school classics"
          />
          {q && (
            <button
              onClick={() => setQ("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full px-2 py-0.5 text-xs text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              Clear
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setGroup("ALL")}
            className={cn(
              "rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors",
              group === "ALL"
                ? "border-fuchsia-400/60 bg-fuchsia-500/15 text-fuchsia-200"
                : "border-white/[0.1] text-muted-foreground hover:text-foreground",
            )}
          >
            All vault
          </button>
          {groups.map((g) => (
            <button
              key={g.group}
              onClick={() => setGroup(g.group === group ? "ALL" : g.group)}
              className={cn(
                "rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors",
                group === g.group
                  ? "border-fuchsia-400/60 bg-fuchsia-500/15 text-fuchsia-200"
                  : "border-white/[0.1] text-muted-foreground hover:text-foreground",
              )}
            >
              {g.group} · {g.items.length}
            </button>
          ))}
        </div>
      </div>

      {/* results */}
      {searching ? (
        results.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {results.map((m) => (
              <ClassicCard key={m.videoId} videoId={m.videoId} title={m.title} studio={m.studio} thumb={m.thumb} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <SearchX className="h-8 w-8 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">
              Nothing in the vault matches “{q}” yet. The nightly hunt keeps digging — try another name.
            </p>
          </div>
        )
      ) : (
        groups.map((g) => (
          <section key={g.group} className="mb-10">
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">
                {g.group}
              </h2>
              <span className="text-[11px] text-muted-foreground/70">{g.items.length} movies</span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {g.items.map((m) => (
                <ClassicCard key={m.videoId} videoId={m.videoId} title={m.title} studio={m.studio} thumb={m.thumb} />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}

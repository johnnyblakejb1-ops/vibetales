"use client";

// ============================================================
// Short Dramas — browse & search.
// A grid of bite-sized vertical dramas with live search.
// Everything (covers included) is served by VibeTales itself.
// ============================================================
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Clapperboard, Flame, Search, SearchX } from "lucide-react";
import { cn } from "@/lib/utils";

type ShortCard = {
  slug: string;
  id: string;
  title: string;
  eps?: number;
  cover: string;
};

export function ShortsBrowse() {
  const [q, setQ] = useState("");
  const [items, setItems] = useState<ShortCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [miss, setMiss] = useState(false);
  const seq = useRef(0);

  // trending first, then live search as the user types
  useEffect(() => {
    const term = q.trim();
    const my = ++seq.current;

    const timer = setTimeout(() => {
      if (term.length < 2) {
        setLoading(true);
        setMiss(false);
        fetch("/api/shorts/trending", { cache: "no-store" })
          .then((r) => r.json())
          .then((d) => {
            if (my !== seq.current) return;
            setItems(Array.isArray(d?.items) ? d.items : []);
          })
          .catch(() => {
            if (my === seq.current) setItems([]);
          })
          .finally(() => {
            if (my === seq.current) setLoading(false);
          });
        return;
      }

      setSearching(true);
      setMiss(false);
      fetch(`/api/shorts/search?q=${encodeURIComponent(term)}`, { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => {
          if (my !== seq.current) return;
          const rows: ShortCard[] = Array.isArray(d?.items) ? d.items : [];
          setItems(rows);
          setMiss(rows.length === 0);
        })
        .catch(() => {
          if (my === seq.current) setMiss(true);
        })
        .finally(() => {
          if (my === seq.current) setSearching(false);
        });
    }, term.length < 2 ? 0 : 350);

    return () => clearTimeout(timer);
  }, [q]);

  return (
    <div>
      {/* heading */}
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-fuchsia-500/30 bg-fuchsia-500/10">
          <Clapperboard className="h-6 w-6 text-fuchsia-400" />
        </span>
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Short Dramas
          </h1>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
            Bite-sized stories you can&apos;t stop watching — every episode free.
          </p>
        </div>
      </div>

      {/* search */}
      <div className="relative mb-7">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search dramas — mafia, billionaire, revenge, werewolf…"
          className="w-full rounded-full border border-white/10 bg-card py-3 pl-11 pr-4 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-fuchsia-500/60"
          aria-label="Search short dramas"
        />
        {searching && (
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[11px] text-muted-foreground">
            searching…
          </span>
        )}
      </div>

      {/* grid label */}
      <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        {q.trim().length >= 2 ? (
          <>Results for &ldquo;{q.trim()}&rdquo;</>
        ) : (
          <>
            <Flame className="h-3.5 w-3.5 text-amber-500" /> Trending now
          </>
        )}
      </p>

      {/* grid */}
      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-[3/4] w-full rounded-xl bg-white/[0.06]" />
              <div className="mt-2 h-3 w-3/4 rounded bg-white/[0.06]" />
            </div>
          ))}
        </div>
      ) : miss ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-card py-14 text-center">
          <SearchX className="h-8 w-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            Nothing found for &ldquo;{q.trim()}&rdquo; — try another word (mafia, revenge, CEO…).
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {items.map((c) => (
            <Link
              key={c.slug}
              href={`/shorts/${c.slug}`}
              className="group outline-none"
              aria-label={`Watch ${c.title}`}
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl border border-white/10 bg-card transition-all group-hover:border-fuchsia-500/60 group-hover:shadow-[0_0_24px_-8px_oklch(0.62_0.25_320/0.7)] group-focus-visible:border-fuchsia-500/60">
                <img
                  src={c.cover}
                  alt={c.title}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/70 to-transparent" />
                {typeof c.eps === "number" && c.eps > 0 && (
                  <span className="absolute right-1.5 top-1.5 rounded-full bg-black/65 px-2 py-0.5 text-[10px] font-semibold text-white/90 backdrop-blur">
                    {c.eps} eps
                  </span>
                )}
                <span
                  className={cn(
                    "absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded-full bg-fuchsia-600/85 px-2 py-0.5",
                    "text-[10px] font-bold text-white opacity-0 transition-opacity group-hover:opacity-100",
                  )}
                >
                  <Clapperboard className="h-3 w-3" /> Watch
                </span>
              </div>
              <p className="mt-2 line-clamp-2 text-[13px] font-semibold leading-snug text-foreground/90 group-hover:text-foreground">
                {c.title}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

"use client";

// ============================================================
// Short Dramas — browse the FULL catalog.
// · Trope filter chips → deep, paginated shelves (hundreds of
//   pages worth of dramas, covers included, all VibeTales-served)
// · Live search across the whole 4,500+ catalog
// · One-tap entry into the binge feed
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Clapperboard, Flame, Loader2, Search, SearchX, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

type ShortCard = {
  slug: string;
  id: string;
  title: string;
  eps?: number;
  cover: string;
  trope?: string;
  tropeLabel?: string;
};

type TropeInfo = { slug: string; label: string };

export function ShortsBrowse() {
  const [q, setQ] = useState("");
  const [trope, setTrope] = useState<string | null>(null);
  const [tropeLabel, setTropeLabel] = useState<string>("All dramas");
  const [tropes, setTropes] = useState<TropeInfo[]>([]);
  const [items, setItems] = useState<ShortCard[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searching, setSearching] = useState(false);
  const [miss, setMiss] = useState(false);
  const seq = useRef(0);

  const inSearch = q.trim().length >= 2;

  // browse mode — trope shelves, paginated
  useEffect(() => {
    if (inSearch) return;
    const my = ++seq.current;
    setLoading(true);
    setMiss(false);
    setPage(1);
    fetch(`/api/shorts/catalog?trope=${encodeURIComponent(trope ?? "")}&page=1`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (my !== seq.current) return;
        setItems(Array.isArray(d?.items) ? d.items : []);
        setHasMore(Boolean(d?.hasMore));
        if (d?.label) setTropeLabel(String(d.label));
        if (Array.isArray(d?.tropes) && d.tropes.length > 0) setTropes(d.tropes);
      })
      .catch(() => {
        if (my === seq.current) setItems([]);
      })
      .finally(() => {
        if (my === seq.current) setLoading(false);
      });
  }, [trope, inSearch]);

  // search mode — live results as the user types
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setSearching(false);
      setMiss(false);
      return;
    }
    const my = ++seq.current;
    const timer = setTimeout(() => {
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
    }, 350);
    return () => clearTimeout(timer);
  }, [q]);

  const loadMore = useCallback(() => {
    if (loadingMore || inSearch || !hasMore) return;
    const next = page + 1;
    setLoadingMore(true);
    fetch(`/api/shorts/catalog?trope=${encodeURIComponent(trope ?? "")}&page=${next}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        const rows: ShortCard[] = Array.isArray(d?.items) ? d.items : [];
        setItems((cur) => [...cur, ...rows]);
        setHasMore(Boolean(d?.hasMore));
        setPage(next);
      })
      .catch(() => {
        // stay on the same page; user can retry
      })
      .finally(() => setLoadingMore(false));
  }, [hasMore, loadingMore, page, inSearch, trope]);

  return (
    <div>
      {/* heading */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-fuchsia-500/30 bg-fuchsia-500/10">
            <Clapperboard className="h-6 w-6 text-fuchsia-400" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Short Dramas
            </h1>
            <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
              Thousands of bite-sized stories — every episode free.
            </p>
          </div>
        </div>
        {/* the binge entry */}
        <Link
          href="/feed"
          className="group flex items-center gap-2.5 rounded-full border border-fuchsia-500/50 bg-gradient-to-r from-fuchsia-600/20 to-violet-600/20 px-5 py-2.5 text-sm font-bold text-fuchsia-200 transition-all hover:border-fuchsia-400 hover:shadow-[0_0_28px_-8px_oklch(0.62_0.25_320/0.8)]"
        >
          <Zap className="h-4 w-4 transition-transform group-hover:scale-110" />
          Binge feed
          <span className="hidden text-[11px] font-medium text-muted-foreground sm:inline">
            swipe like TikTok
          </span>
        </Link>
      </div>

      {/* search */}
      <div className="relative mb-5">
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

      {/* trope chips */}
      {!inSearch && tropes.length > 0 && (
        <div className="mb-5 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            onClick={() => setTrope(null)}
            className={cn(
              "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors",
              trope === null
                ? "bg-fuchsia-600 text-white"
                : "border border-white/10 bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            All
          </button>
          {tropes.map((t) => (
            <button
              key={t.slug}
              onClick={() => setTrope(t.slug)}
              className={cn(
                "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors",
                trope === t.slug
                  ? "bg-fuchsia-600 text-white"
                  : "border border-white/10 bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {/* grid label */}
      <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        {inSearch ? (
          <>Results for &ldquo;{q.trim()}&rdquo;</>
        ) : trope !== null ? (
          <>{tropeLabel}</>
        ) : (
          <>
            <Flame className="h-3.5 w-3.5 text-amber-500" /> Fresh &amp; trending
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
        <>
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

          {/* deep pagination */}
          {!inSearch && hasMore && (
            <div className="mt-8 flex justify-center">
              <button
                onClick={loadMore}
                disabled={loadingMore}
                className="flex items-center gap-2 rounded-full border border-fuchsia-500/40 bg-fuchsia-500/10 px-6 py-3 text-sm font-bold text-fuchsia-200 transition-all hover:border-fuchsia-400 hover:bg-fuchsia-500/20 disabled:opacity-60"
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Loading more dramas…
                  </>
                ) : (
                  <>Load more dramas</>
                )}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

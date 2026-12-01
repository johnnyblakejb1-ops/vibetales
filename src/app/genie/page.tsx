"use client";

// ============================================================
// GENIE DANCER — one search over every VibeTales vault.
// Type a name ("Isakaba", "kung fu", "vampire", a studio…)
// and the genie pulls instant, playable results from the
// Hollywood & Action shelf, the classics vault, Nollywood,
// the Cinema Classics archive and the complete shows.
// Every answer plays in-app through the official embed —
// no dead links, no leaving the site.
// ============================================================
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Search, SearchX, Sparkles, Zap } from "lucide-react";
import { BottomNav } from "@/components/vibetales/shell";
import { cn } from "@/lib/utils";

type GenieHit = {
  kind: string;
  title: string;
  sub: string;
  year: number | null;
  thumb: string;
  href: string;
};

const KIND_STYLE: Record<string, string> = {
  "Hollywood & Action": "bg-cyan-500/80",
  "Classics Vault": "bg-fuchsia-500/80",
  Nollywood: "bg-violet-500/80",
  "Cinema Classics": "bg-amber-500/80",
  "Complete Series": "bg-emerald-500/80",
};

const SUGGESTIONS = [
  "kung fu",
  "Isakaba",
  "Karishika",
  "vampire",
  "western",
  "Maverick",
  "Anime",
  "shrine",
];

export default function GenieDancerPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GenieHit[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  async function runSearch(q: string) {
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setLoading(true);
    try {
      const res = await fetch(`/api/genie?q=${encodeURIComponent(q)}`, {
        signal: ac.signal,
      });
      const data = await res.json();
      setResults(data.results || []);
      setTotal(data.total ?? null);
    } catch {
      /* aborted — a newer search is running */
    } finally {
      setLoading(false);
      setSearched(true);
    }
  }

  // live search — the genie answers while you type
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      setSearched(false);
      setLoading(false);
      return;
    }
    const t = setTimeout(() => runSearch(q), 280);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  return (
    <main className="min-h-dvh bg-background">
      <div className="mx-auto w-full max-w-5xl px-4 pb-28 pt-10 sm:px-6">
        <header className="mb-8 text-center">
          <h1 className="font-display text-4xl font-extrabold leading-tight sm:text-5xl">
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
              🧞‍♂️ Genie Dancer
            </span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
            One search over every vault —{" "}
            <span className="font-bold text-foreground">
              {total != null ? total.toLocaleString() : "1,300+"}
            </span>{" "}
            verified full movies &amp; shows. Type a title, an actor, a studio or a
            genre. Everything plays right here, free.
          </p>
        </header>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const q = query.trim();
            if (q.length >= 2) runSearch(q);
          }}
          className="mx-auto mb-6 flex max-w-2xl gap-2"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={'Try “Isakaba”, “kung fu”, “Popcornflix”, “western”…'}
              className="w-full rounded-full border border-white/10 bg-white/[0.04] py-3 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-fuchsia-400/60 focus:outline-none"
              aria-label="Search the whole vault"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 text-sm font-bold text-white shadow-lg transition-all hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Dancing…" : "Grant"}
          </button>
        </form>

        {!searched && (
          <div className="mx-auto mb-10 flex max-w-2xl flex-wrap justify-center gap-1.5">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setQuery(s)}
                className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-[11px] font-semibold text-muted-foreground transition-all hover:border-fuchsia-400/40 hover:text-foreground"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {searched && !loading && results.length === 0 && (
          <div className="mx-auto mb-10 max-w-md rounded-2xl border border-white/[0.08] bg-white/[0.03] p-8 text-center">
            <SearchX className="mx-auto mb-3 h-8 w-8 text-muted-foreground/60" />
            <p className="text-sm font-semibold text-foreground">
              The genie found nothing for “{query}”
            </p>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              It only answers from the verified vaults — try another title,
              actor, studio or genre.
            </p>
          </div>
        )}

        {results.length > 0 && (
          <>
            <p className="mb-4 text-center text-[11px] font-bold uppercase tracking-[0.25em] text-muted-foreground/60">
              <Sparkles className="mr-1 inline h-3 w-3" />
              {results.length} wish{results.length === 1 ? "" : "es"} granted
              {loading ? " — still dancing…" : ""}
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {results.map((r) => (
                <Link
                  key={r.href}
                  href={r.href}
                  className="group overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.03] transition-all hover:border-fuchsia-400/40"
                >
                  <div className="relative aspect-video overflow-hidden bg-black">
                    <div
                      aria-hidden
                      className="absolute inset-0 scale-110 blur-lg saturate-[1.3]"
                      style={{ backgroundImage: `url(${r.thumb})`, backgroundSize: "cover" }}
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={r.thumb}
                      alt={`${r.title} cover`}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                    <span
                      className={cn(
                        "absolute bottom-1.5 left-2 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white",
                        KIND_STYLE[r.kind] || "bg-black/60",
                      )}
                    >
                      {r.kind}
                    </span>
                    <span className="absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      <span className="grid h-11 w-11 place-items-center rounded-full bg-fuchsia-600/90 text-white shadow-lg">
                        <Zap className="h-5 w-5" />
                      </span>
                    </span>
                  </div>
                  <p className="line-clamp-2 px-2.5 pt-2 text-[11.5px] font-semibold leading-tight text-foreground/90">
                    {r.title}
                    {r.year != null && (
                      <span className="ml-1 text-muted-foreground">({r.year})</span>
                    )}
                  </p>
                  {r.sub && (
                    <p className="line-clamp-1 px-2.5 pb-2 pt-0.5 text-[10px] text-muted-foreground/70">
                      {r.sub}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
      <BottomNav />
    </main>
  );
}

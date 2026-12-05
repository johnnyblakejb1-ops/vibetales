"use client";

// Tales shelf — genre-first browsing for the binge serials + the classics vault.
// Client component: genre chips filter instantly, no page reload.

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  BookHeart,
  BookOpen,
  ChevronRight,
  Clock,
  Ghost,
  Globe,
  Heart,
  Hourglass,
  Layers,
  Laugh,
  MoonStar,
  Search,
  ShieldCheck,
  Sparkles,
  Wand2,
  Zap,
} from "lucide-react";
import { clock, serialGenreCount, serials } from "@/lib/serials";
import { tales } from "@/lib/tales";
import { books, bookGenreCount, fmtMinutes } from "@/lib/books";
import type { Serial } from "@/lib/serials";
import type { Tale } from "@/lib/tales";
import type { BookMeta } from "@/lib/books";

const GENRE_STYLE: Record<
  string,
  { chip: string; active: string; badge: string; icon: React.ComponentType<{ className?: string }> }
> = {
  All: {
    chip: "border-amber-500/30 bg-amber-500/10 text-amber-300",
    active: "border-amber-400 bg-amber-400 text-black",
    badge: "border-amber-400/30 bg-amber-500/10 text-amber-300",
    icon: Layers,
  },
  Romance: {
    chip: "border-rose-500/30 bg-rose-500/10 text-rose-300",
    active: "border-rose-400 bg-rose-400 text-black",
    badge: "border-rose-400/30 bg-rose-500/10 text-rose-300",
    icon: Heart,
  },
  Scary: {
    chip: "border-red-500/30 bg-red-500/10 text-red-300",
    active: "border-red-400 bg-red-400 text-black",
    badge: "border-red-400/30 bg-red-500/10 text-red-300",
    icon: Ghost,
  },
  Funny: {
    chip: "border-yellow-500/30 bg-yellow-500/10 text-yellow-300",
    active: "border-yellow-400 bg-yellow-400 text-black",
    badge: "border-yellow-400/30 bg-yellow-500/10 text-yellow-300",
    icon: Laugh,
  },
  Thriller: {
    chip: "border-orange-500/30 bg-orange-500/10 text-orange-300",
    active: "border-orange-400 bg-orange-400 text-black",
    badge: "border-orange-400/30 bg-orange-500/10 text-orange-300",
    icon: Zap,
  },
  Fantasy: {
    chip: "border-fuchsia-500/30 bg-fuchsia-500/10 text-fuchsia-300",
    active: "border-fuchsia-400 bg-fuchsia-400 text-black",
    badge: "border-fuchsia-400/30 bg-fuchsia-500/10 text-fuchsia-300",
    icon: Wand2,
  },
  Mystery: {
    chip: "border-violet-500/30 bg-violet-500/10 text-violet-300",
    active: "border-violet-400 bg-violet-400 text-black",
    badge: "border-violet-400/30 bg-violet-500/10 text-violet-300",
    icon: Search,
  },
  Folklore: {
    chip: "border-teal-500/30 bg-teal-500/10 text-teal-300",
    active: "border-teal-400 bg-teal-400 text-black",
    badge: "border-teal-400/30 bg-teal-500/10 text-teal-300",
    icon: Globe,
  },
  Library: {
    chip: "border-sky-500/30 bg-sky-500/10 text-sky-300",
    active: "border-sky-400 bg-sky-400 text-black",
    badge: "border-sky-400/30 bg-sky-500/10 text-sky-300",
    icon: BookOpen,
  },
  Classics: {
    chip: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    active: "border-emerald-400 bg-emerald-400 text-black",
    badge: "border-emerald-400/30 bg-emerald-500/10 text-emerald-300",
    icon: BookHeart,
  },
};

const CHIP_ORDER = [
  "All", "Romance", "Scary", "Funny", "Thriller", "Fantasy", "Mystery",
  "Folklore", "Classics", "Library",
];

const BOOK_GENRES = new Set(["Romance", "Fantasy", "Folklore"]);

export default function TalesShelf({ serialList }: { serialList: Serial[] }) {
  const [active, setActive] = useState("All");

  const shownSerials = useMemo(() => {
    if (active === "All") return serialList;
    if (active === "Classics" || active === "Library" || active === "Folklore") return [];
    return serialList.filter((s) => s.genre === active);
  }, [active, serialList]);

  const showClassics = active === "All" || active === "Classics";
  const shownBooks =
    active === "All" || active === "Library"
      ? books
      : BOOK_GENRES.has(active)
        ? books.filter((b) => b.genre === active)
        : [];

  return (
    <div>
      {/* genre nav */}
      <div className="rail sticky top-2 z-20 -mx-4 mt-8 flex gap-2 overflow-x-auto bg-background/80 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:border-white/[0.06] sm:px-3">
        {CHIP_ORDER.map((g) => {
          const st = GENRE_STYLE[g] ?? GENRE_STYLE.All;
          const isActive = active === g;
          const count =
            g === "All"
              ? serials.length + tales.length + books.length
              : g === "Classics"
                ? tales.length
                : g === "Library"
                  ? books.length
                  : serialGenreCount(g) + (BOOK_GENRES.has(g) ? bookGenreCount(g) : 0);
          return (
            <button
              key={g}
              onClick={() => setActive(g)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all ${
                isActive ? st.active : st.chip
              }`}
            >
              <st.icon className="h-3.5 w-3.5" />
              {g}
              <span className="opacity-60">{count}</span>
            </button>
          );
        })}
      </div>

      {/* serial cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {shownSerials.map((s) => {
          const st = GENRE_STYLE[s.genre] ?? GENRE_STYLE.All;
          const GIcon = st.icon;
          return (
            <Link
              key={s.slug}
              href={`/tales/serial/${s.slug}`}
              className="glass glass-top card-neon group relative overflow-hidden rounded-2xl p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${st.badge}`}
                >
                  <GIcon className="h-3 w-3" /> {s.genre}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-300/90">
                  <Hourglass className="h-3 w-3" /> {s.status}
                </span>
              </div>
              <h2 className="mt-3 font-display text-xl font-extrabold tracking-tight transition-colors group-hover:text-amber-300">
                {s.title}
              </h2>
              <p className="mt-1.5 text-sm font-semibold text-foreground/80">{s.hook}</p>
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                {s.blurb}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Layers className="h-3.5 w-3.5" /> {s.episodes.length} episodes
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> {clock(s.minutes)} total
                </span>
                <span className="inline-flex items-center gap-1">
                  <MoonStar className="h-3.5 w-3.5" /> Cliffhanger endings
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  By {s.author}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300">
                  Start Episode 1
                  <ChevronRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          );
        })}

        {active !== "All" && active !== "Classics" && !BOOK_GENRES.has(active) &&
          active !== "Library" && shownSerials.length === 0 && (
          <div className="col-span-full rounded-2xl border border-dashed border-border/60 p-8 text-center text-sm text-muted-foreground">
            Nothing on this shelf yet — new serials are being written.
          </div>
        )}
      </div>

      {/* the library — free full-length books */}
      {shownBooks.length > 0 && (
        <section className="mt-12">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="eyebrow">The library</p>
              <h2 className="font-display text-2xl font-extrabold tracking-tight">
                Whole books, free
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {books.length} full-length public-domain books Alice hunted down — the great
                romances, the original fairy-tale collections, the African folklore shelves.
                Chapter by chapter, no cliffhangers, no paywall.
              </p>
            </div>
            <span className="hidden shrink-0 items-center gap-1 rounded-full border border-sky-400/25 bg-sky-500/10 px-3 py-1 text-xs text-sky-300 sm:inline-flex">
              <BookOpen className="h-3.5 w-3.5" /> {books.length} books
            </span>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {shownBooks.map((b: BookMeta) => {
              const st = GENRE_STYLE[b.genre] ?? GENRE_STYLE.All;
              const GIcon = st.icon;
              return (
                <Link
                  key={b.slug}
                  href={`/tales/book/${b.slug}`}
                  className="glass glass-top card-neon group relative overflow-hidden rounded-2xl p-5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${st.badge}`}
                    >
                      <GIcon className="h-3 w-3" /> {b.genre}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      {b.year}
                    </span>
                  </div>
                  <h2 className="mt-3 font-display text-xl font-extrabold tracking-tight transition-colors group-hover:text-amber-300">
                    {b.title}
                  </h2>
                  <p className="mt-1 text-sm font-semibold text-amber-400/80">by {b.author}</p>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                    {b.blurb}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="h-3.5 w-3.5" /> {b.chapterCount} chapters
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {fmtMinutes(b.minutes)} total
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-3">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                      Free · public domain
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300">
                      Start Chapter 1
                      <ChevronRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* classics vault */}
      {showClassics && (
        <section className="mt-12">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="eyebrow">The vault</p>
              <h2 className="font-display text-2xl font-extrabold tracking-tight">
                Classics vault
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                The gentle shelf — {tales.length} public-domain classics from Wilde, Andersen,
                Jacobs &amp; Potter. Family-safe, free forever, no cliff-hangers.
              </p>
            </div>
            <span className="hidden shrink-0 items-center gap-1 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300 sm:inline-flex">
              <ShieldCheck className="h-3.5 w-3.5" /> Family-safe
            </span>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {tales.map((t: Tale) => (
              <Link
                key={t.slug}
                href={`/tales/${t.slug}`}
                className="glass group relative overflow-hidden rounded-xl p-4 transition-colors hover:border-amber-400/30"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-sm font-bold tracking-tight transition-colors group-hover:text-amber-300">
                    {t.title}
                  </h3>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[10px] text-muted-foreground">
                    <Clock className="h-3 w-3" /> {t.minutes} min
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] font-semibold text-amber-400/80">{t.author}</p>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {t.blurb}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* what's next */}
      <div className="mt-10 rounded-2xl border border-dashed border-border/60 p-6 text-center text-sm leading-relaxed text-muted-foreground">
        Alice is writing night shifts now — next episodes and new serials land on this shelf first.
        <span className="mt-2 flex items-center justify-center gap-1.5 font-semibold text-foreground/80">
          <Sparkles className="h-4 w-4 text-amber-400" /> Every episode ends on a cliffhanger. That
          is the house rule.
          <ArrowRight className="h-4 w-4 text-amber-400" />
        </span>
      </div>
    </div>
  );
}

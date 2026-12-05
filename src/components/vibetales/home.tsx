"use client";

// ============================================================
// VibeTales 2050 home v2 — built from zero, not painted.
// 1. CINEMA BILLBOARD  — auto-rotating full-bleed hero with
//    kinetic type, ambient cover light and episode progress.
// 2. CONTINUE READING  — the resume deck.
// 3. CHART             — a real leaderboard, numbered rows.
// 4. GENRE WORLDS      — a snap rail of glowing worlds.
// 5. TRANSMISSION      — watch / read / write portal tiles.
// 6. COMEDY WIRE       — jokes on a marquee.
// Same data and behaviour as before — a different building.
// ============================================================
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useVibe, allUnlocked } from "@/lib/store";
import { dramaSeries, aiSeries, totalMinutes, allJokes } from "@/content";
import type { Series } from "@/content/types";
import { GENRES, genresFor } from "@/lib/genres";
import { SponsoredLink } from "./monetize";
import { VibeMark } from "./mark";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SectionHead } from "./fx";
import { GenreIcon } from "./genre-icon";
import { cn } from "@/lib/utils";
import {
  Clock, Flame, ChevronRight, ChevronUp, Lock, Users, PenLine,
  Clapperboard, Gem, TrendingUp, Play, Heart, Search, Zap,
  GraduationCap, Feather, Wand2, LibraryBig, BookOpenText, Radio,
  Crown, DoorOpen, Sparkles, BookHeart,
} from "lucide-react";

const icons = {
  flame: Zap,
  crown: Crown,
  door: DoorOpen,
  sparkles: Sparkles,
};

const genreIcons = {
  heart: Heart,
  search: Search,
  zap: Zap,
  users: Users,
  cap: GraduationCap,
  feather: Feather,
  wand: Wand2,
  flame: Flame,
};

/** Neon glow classes per genre — every world its own colour. */
const genreGlow: Record<string, { chip: string; shadow: string; fog: string; ring: string }> = {
  Romance: { chip: "bg-rose-500/15 text-rose-300", shadow: "shadow-[0_0_24px_-6px_oklch(0.7_0.2_15/0.7)]", fog: "bg-rose-500/10", ring: "from-rose-500/40" },
  Mystery: { chip: "bg-violet-500/15 text-violet-300", shadow: "shadow-[0_0_24px_-6px_oklch(0.62_0.25_295/0.7)]", fog: "bg-violet-500/10", ring: "from-violet-500/40" },
  Thriller: { chip: "bg-red-500/15 text-red-300", shadow: "shadow-[0_0_24px_-6px_oklch(0.63_0.24_25/0.7)]", fog: "bg-red-500/10", ring: "from-red-500/40" },
  Family: { chip: "bg-amber-500/15 text-amber-300", shadow: "shadow-[0_0_24px_-6px_oklch(0.8_0.16_85/0.7)]", fog: "bg-amber-500/10", ring: "from-amber-500/40" },
  Campus: { chip: "bg-sky-500/15 text-sky-300", shadow: "shadow-[0_0_24px_-6px_oklch(0.68_0.16_240/0.7)]", fog: "bg-sky-500/10", ring: "from-sky-500/40" },
  Shorts: { chip: "bg-emerald-500/15 text-emerald-300", shadow: "shadow-[0_0_24px_-6px_oklch(0.7_0.17_162/0.7)]", fog: "bg-emerald-500/10", ring: "from-emerald-500/40" },
  Fantasy: { chip: "bg-fuchsia-500/15 text-fuchsia-300", shadow: "shadow-[0_0_24px_-6px_oklch(0.66_0.28_328/0.7)]", fog: "bg-fuchsia-500/10", ring: "from-fuchsia-500/40" },
  Mature: { chip: "bg-red-500/15 text-red-300", shadow: "shadow-[0_0_24px_-6px_oklch(0.63_0.24_25/0.7)]", fog: "bg-red-500/10", ring: "from-red-500/40" },
};

/** Poster art — gradient stage, generated title art, scanlines,
 *  light bloom and the brand sigil. No bitmaps needed: every
 *  poster is drawn live from the story title. sm = row thumbs,
 *  md = cards, lg = the big browse grid. */
export function SeriesCover({
  gradient,
  icon,
  size = "md",
  letter,
}: {
  gradient: string;
  icon: keyof typeof icons;
  size?: "sm" | "md" | "lg";
  /** title of the story — its first letter becomes the poster art */
  letter?: string;
}) {
  const h = size === "lg" ? "h-44" : size === "sm" ? "h-16" : "h-32";
  const initial = (letter ?? "").trim().charAt(0).toUpperCase();
  return (
    <div className={`sheen relative flex ${h} items-center justify-center overflow-hidden bg-gradient-to-br ${gradient}`}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_14%,oklch(1_0_0/0.2),transparent_55%)]" />
      {initial ? (
        size === "lg" ? (
          <>
            <span
              aria-hidden
              className="pointer-events-none absolute -right-1 -top-4 select-none font-display text-[7rem] font-extrabold leading-none text-white/[0.17]"
            >
              {initial}
            </span>
            <span className="absolute left-2.5 top-2.5">
              <VibeMark size={26} orbit={false} glow={false} />
            </span>
          </>
        ) : (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 flex items-center justify-center font-display text-[2.5rem] font-extrabold leading-none text-white/30"
          >
            {initial}
          </span>
        )
      ) : (
        <VibeMark
          size={size === "lg" ? 56 : size === "sm" ? 24 : 42}
          orbit={false}
          glow={false}
          className="relative drop-shadow-[0_0_16px_oklch(1_0_0/0.45)]"
        />
      )}
      <div className="scanlines absolute inset-0 opacity-40" />
      <div className="absolute -bottom-10 left-1/2 h-24 w-40 -translate-x-1/2 rounded-full bg-white/15 blur-2xl" />
    </div>
  );
}

/* ============================================================
   1 · CINEMA BILLBOARD — auto-rotating hero
   ============================================================ */
const BILLBOARD_MS = 7000;

function CinemaBillboard({ stories }: { stories: Series[] }) {
  const navigate = useVibe((s) => s.navigate);
  const [i, setI] = useState(0);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setI((v) => (v + 1) % stories.length);
      setCycle((c) => c + 1);
    }, BILLBOARD_MS);
    return () => clearInterval(t);
  }, [stories.length]);

  const s = stories[i];
  const allStories = [...dramaSeries, ...aiSeries];
  const totalEpisodes = allStories.reduce((n, x) => n + x.episodes.length, 0);
  const totalMinutesAll = allStories.reduce((n, x) => n + totalMinutes(x), 0);

  return (
    <section className="relative overflow-hidden rounded-[2rem]">
      {/* ambient light from the current poster */}
      <AnimatePresence mode="popLayout">
        <motion.div
          key={`bg-${s.id}`}
          initial={{ opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.1, ease: "easeOut" }}
          className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${s.gradient} opacity-[0.34]`}
        />
      </AnimatePresence>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_85%_0%,transparent_30%,oklch(0.12_0.024_290/0.88)_78%)]" />
      <div className="scanlines pointer-events-none absolute inset-0 opacity-25" />
      <div className="scan-beam" />

      <div className="relative border border-white/[0.09] bg-white/[0.015] p-6 backdrop-blur-[2px] sm:p-10">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2.5">
            <span className="live-dot live-halo relative" />
            <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-cyan-200/90">
              Tonight&apos;s binge
            </span>
          </span>
          {/* slide selector */}
          <div className="flex items-center gap-1.5">
            {stories.map((x, xi) => (
              <button
                key={x.id}
                onClick={() => { setI(xi); setCycle((c) => c + 1); }}
                aria-label={`Show ${x.title}`}
                className="group relative h-1.5 overflow-hidden rounded-full bg-white/15 transition-all"
                style={{ width: xi === i ? 34 : 14 }}
              >
                {xi === i && (
                  <motion.span
                    key={`bar-${cycle}`}
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: BILLBOARD_MS / 1000, ease: "linear" }}
                    className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-300"
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={s.id}
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -18 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="mt-7 grid items-center gap-8 lg:grid-cols-[1fr_auto]"
          >
            <div className="min-w-0">
              <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-fuchsia-300/90">
                {genresFor(s.id)[0] ?? "Original"} · VibeTales original
              </p>
              <h1 className="mt-3 font-display text-[2.1rem] font-extrabold leading-[1.04] tracking-tight sm:text-5xl lg:text-[3.4rem]">
                <span className="grad-kinetic">{s.title}</span>
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-foreground/75 sm:text-base">
                {s.tagline}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button
                  onClick={() => navigate({ name: "series", id: s.id })}
                  className="btn-neon h-12 rounded-full px-7 font-display text-sm font-bold tracking-wide transition-all"
                >
                  <Play className="mr-2 h-4 w-4" /> Start Episode 1
                  <ChevronRight className="ml-1.5 h-4 w-4" />
                </Button>
                <div className="glass flex items-center gap-2 rounded-full px-4 py-2.5 text-xs text-muted-foreground">
                  <Clock className="h-3.5 w-3.5 text-cyan-300" />
                  {totalMinutes(s)} min · {s.episodes.length} episodes
                </div>
              </div>
            </div>

            {/* floating poster */}
            <button
              onClick={() => navigate({ name: "series", id: s.id })}
              className="animate-float-y relative hidden lg:block"
              aria-label={`Open ${s.title}`}
            >
              <div className="absolute -inset-6 rounded-[2.2rem] bg-gradient-to-br from-violet-600/45 via-fuchsia-500/25 to-cyan-400/45 blur-2xl" />
              <div className="holo-frame relative w-52 overflow-hidden rounded-3xl">
                <div className={`relative flex h-64 items-center justify-center overflow-hidden bg-gradient-to-br ${s.gradient}`}>
                  <div className="grid-overlay absolute inset-0 opacity-60" />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -right-3 -top-6 select-none font-display text-[11rem] font-extrabold leading-none text-white/[0.15]"
                  >
                    {s.title.trim().charAt(0).toUpperCase()}
                  </span>
                  <div className="scanlines absolute inset-0 opacity-35" />
                  <VibeMark size={64} orbit={false} glow={false} className="relative drop-shadow-[0_0_22px_oklch(1_0_0/0.5)]" />
                  {/* the cover's own title — so the poster reads as art, not a placeholder */}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent px-4 pb-3.5 pt-12 text-left">
                    <p className="font-display text-lg font-extrabold leading-tight text-white drop-shadow-[0_2px_10px_oklch(0_0_0/0.7)]">
                      {s.title}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between bg-black/45 px-4 py-2.5 backdrop-blur">
                  <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-cyan-300">
                    Now showing
                  </span>
                  <Play className="h-3.5 w-3.5 text-fuchsia-300" />
                </div>
              </div>
            </button>
          </motion.div>
        </AnimatePresence>

        {/* nexus stats */}
        <div className="relative mt-9 grid grid-cols-3 gap-3 border-t border-white/[0.08] pt-6 sm:max-w-lg">
          {[
            { v: allStories.length, l: "Series", c: "text-violet-300 [text-shadow:0_0_16px_oklch(0.67_0.23_310/0.6)]" },
            { v: totalEpisodes, l: "Episodes", c: "text-fuchsia-300 [text-shadow:0_0_16px_oklch(0.72_0.19_328/0.6)]" },
            { v: `${Math.round(totalMinutesAll / 60)}h+`, l: "Of drama", c: "text-cyan-300 [text-shadow:0_0_16px_oklch(0.79_0.13_215/0.6)]" },
          ].map((x) => (
            <div key={x.l}>
              <p className={cn("font-display text-2xl font-extrabold leading-none sm:text-3xl", x.c)}>{x.v}</p>
              <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                {x.l}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================
   Quick-jump row
   ============================================================ */
function QuickIcon({
  onClick,
  icon,
  label,
  href,
  accent = false,
}: {
  onClick?: () => void;
  icon: React.ReactNode;
  label: string;
  href?: string;
  accent?: boolean;
}) {
  const cls = cn(
    "group flex flex-col items-center gap-2 rounded-2xl px-2 py-3.5 transition-all card-neon",
    accent ? "border border-violet-500/40 bg-violet-500/[0.09]" : "glass",
  );
  const inner = (
    <>
      <span
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-xl transition-transform group-hover:scale-110",
          accent
            ? "bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white shadow-[0_0_20px_-4px_oklch(0.67_0.26_315/0.9)]"
            : "bg-white/[0.06] text-violet-300",
        )}
      >
        {icon}
      </span>
      <span className={cn("text-[11px] font-semibold", accent && "text-violet-200")}>{label}</span>
    </>
  );
  if (href) {
    return (
      <Link href={href} className={cls}>
        {inner}
      </Link>
    );
  }
  return (
    <button onClick={onClick} className={cls}>
      {inner}
    </button>
  );
}

export function HomeView() {
  const navigate = useVibe((s) => s.navigate);
  const progress = useVibe((s) => s.progress);
  const unlocked = useVibe((s) => s.unlocked);
  const serverUnlocked = useVibe((s) => s.serverUnlocked);
  const library = useVibe((s) => s.library);

  const continueId = Object.keys(progress)[0];
  const continueSeries = continueId
    ? [...dramaSeries, ...aiSeries].find((s) => s.id === continueId)
    : undefined;
  const continueEp = continueSeries ? progress[continueSeries.id] : 0;

  const allStories = [...dramaSeries, ...aiSeries];

  return (
    <div className="space-y-10">
      <CinemaBillboard stories={dramaSeries} />

      {/* quick jump */}
      <nav aria-label="Quick jump" className="grid grid-cols-5 gap-2 sm:gap-3">
        <QuickIcon onClick={() => navigate({ name: "list", category: "ALL" })} icon={<BookOpenText className="h-5 w-5" />} label="Stories" />
        <QuickIcon href="/series" accent icon={<Clapperboard className="h-5 w-5" />} label="Watch" />
        <QuickIcon href="/tales" icon={<BookHeart className="h-5 w-5" />} label="Tales" />
        <QuickIcon onClick={() => navigate({ name: "library" })} icon={<LibraryBig className="h-5 w-5" />} label={library.length > 0 ? `Library · ${library.length}` : "Library"} />
        <QuickIcon href="/community" icon={<Users className="h-5 w-5" />} label="Community" />
      </nav>

      {/* CONTINUE READING */}
      {continueSeries && continueEp > 0 && (
        <section>
          <SectionHead index="00" eyebrow="Resume transmission" title="Continue reading" />
          <button
            onClick={() => navigate({ name: "reader", id: continueSeries.id, ep: continueEp })}
            className="glass glass-top card-neon relative flex w-full items-center gap-4 overflow-hidden rounded-2xl p-4 text-left"
          >
            <div className="w-24 shrink-0 overflow-hidden rounded-xl">
              <SeriesCover gradient={continueSeries.gradient} icon={continueSeries.icon} letter={continueSeries.title} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-display font-bold">{continueSeries.title}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Episode {continueEp} of {continueSeries.episodes.length}
              </p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400 shadow-[0_0_10px_oklch(0.67_0.26_315/0.8)]"
                  style={{ width: `${Math.min(100, Math.round((continueEp / continueSeries.episodes.length) * 100))}%` }}
                />
              </div>
              <p className="mt-2 line-clamp-1 text-xs italic text-cyan-300/80">
                “{continueSeries.episodes[continueEp - 1]?.hook}”
              </p>
            </div>
            <span className="btn-neon hidden h-10 w-10 shrink-0 items-center justify-center rounded-full sm:flex">
              <Play className="ml-0.5 h-4 w-4" />
            </span>
          </button>
        </section>
      )}

      {/* THE CHART — leaderboard rows, not cards */}
      <section>
        <SectionHead
          index="01"
          eyebrow="Trending across the galaxy"
          title="The VibeTales chart"
          action="See all"
          onAction={() => navigate({ name: "list", category: "ALL" })}
        />
        <div className="glass glass-top overflow-hidden rounded-2xl">
          {dramaSeries.map((s, i) => {
            const lockedEp = s.episodes.some((e) => e.premium);
            return (
              <button
                key={s.id}
                onClick={() => navigate({ name: "series", id: s.id })}
                className={cn(
                  "group relative flex w-full items-center gap-4 p-4 text-left transition-colors hover:bg-white/[0.045] sm:gap-5",
                  i > 0 && "border-t border-white/[0.06]",
                )}
              >
                {/* rank */}
                <span
                  className={cn(
                    "w-12 shrink-0 text-center font-display text-3xl font-extrabold leading-none transition-colors sm:text-4xl",
                    i === 0 ? "grad-text-gold" : "text-white/15 group-hover:text-white/30",
                  )}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                {/* mini poster */}
                <span className="hidden w-14 shrink-0 overflow-hidden rounded-lg sm:block">
                  <span className="block h-16">
                    <SeriesCover gradient={s.gradient} icon={s.icon} size="sm" letter={s.title} />
                  </span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate font-display text-sm font-bold sm:text-base">{s.title}</span>
                    {i === 0 && (
                      <Badge className="h-5 gap-1 border-amber-400/40 bg-amber-400/10 px-1.5 text-[9px] font-bold uppercase tracking-wider text-amber-300">
                        <Zap className="h-2.5 w-2.5" /> No.1
                      </Badge>
                    )}
                  </span>
                  <span className="mt-0.5 line-clamp-1 block text-xs text-muted-foreground">{s.tagline}</span>
                  <span className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground">
                    <Clock className="h-3 w-3 text-cyan-300/80" /> {totalMinutes(s)} min
                    <span className="opacity-40">·</span> {s.episodes.length} eps
                    {lockedEp && <Lock className="h-3 w-3 text-amber-400" />}
                  </span>
                </span>
                {/* hover play */}
                <span className="relative hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 text-cyan-300 transition-all group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-violet-600 group-hover:to-fuchsia-600 group-hover:text-white sm:flex">
                  <Play className="ml-0.5 h-4 w-4" />
                </span>
                {allUnlocked(unlocked, serverUnlocked, s.id) && (
                  <Badge variant="outline" className="hidden h-5 shrink-0 border-amber-400/40 px-1.5 text-[10px] text-amber-300 md:inline-flex">
                    Unlocked
                  </Badge>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* GENRE WORLDS — snap rail of glowing orbs */}
      <section>
        <SectionHead index="02" eyebrow="Choose your world" title="Genre worlds" />
        <div className="rail pb-2 sm:grid sm:grid-cols-4 sm:gap-3 sm:overflow-visible lg:grid-cols-4">
          {GENRES.map((g) => {
            const Icon = genreIcons[g.icon];
            const count = allStories.filter((s) => genresFor(s.id).includes(g.name)).length;
            const glow = genreGlow[g.name] ?? { chip: "bg-white/[0.06] text-violet-300", shadow: "", fog: "bg-white/[0.05]", ring: "from-white/20" };
            return (
              <button
                key={g.name}
                onClick={() => navigate({ name: "list", category: "ALL", genre: g.name })}
                className="glass card-neon group relative overflow-hidden rounded-2xl p-4 text-left"
              >
                <div className={`pointer-events-none absolute -right-7 -top-7 h-24 w-24 rounded-full blur-2xl transition-opacity ${glow.fog} opacity-70 group-hover:opacity-100`} />
                {/* orbiting ring on hover */}
                <span className={cn("pointer-events-none absolute -right-3 -top-3 h-14 w-14 rounded-full border border-transparent bg-gradient-to-br to-transparent opacity-0 blur-[2px] transition-opacity group-hover:opacity-60", glow.ring)} />
                <div className="relative">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${glow.chip} ${glow.shadow} transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6`}>
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <p className="mt-3 font-display text-sm font-bold">{g.name}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                    {count === 0 ? "Coming soon" : `${count} stor${count === 1 ? "y" : "ies"}`}
                  </p>
                </div>
                {g.mature && (
                  <span className="absolute right-3 top-3 rounded-full border border-red-400/40 bg-red-500/15 px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-red-300">
                    18+
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* TRANSMISSION — the watch banner with film-strip edge */}
      <section>
        <SectionHead index="03" eyebrow="Watch · Swipe · Repeat" title="The Drama Feed" />
        <Link
          href="/series"
          className="holo-frame group relative block overflow-hidden rounded-3xl transition-shadow hover:shadow-[0_0_60px_-14px_oklch(0.67_0.26_315/0.55)]"
        >
          {/* film perforations */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 w-6 opacity-50"
            style={{ backgroundImage: "radial-gradient(circle, oklch(1 0 0/0.28) 2.5px, transparent 3px)", backgroundSize: "12px 18px" }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 w-6 opacity-50"
            style={{ backgroundImage: "radial-gradient(circle, oklch(1 0 0/0.28) 2.5px, transparent 3px)", backgroundSize: "12px 18px" }}
          />
          <div className="scan-beam" />
          <div className="relative px-8 py-9 sm:px-12 sm:py-11">
            <span className="inline-flex items-center gap-2 rounded-full border border-fuchsia-400/40 bg-fuchsia-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-fuchsia-300">
              <span className="live-dot" style={{ background: "#e879f9", boxShadow: "0 0 10px 2px oklch(0.72 0.19 328 / 0.8)" }} />
              Now streaming
            </span>
            <p className="mt-4 max-w-2xl font-display text-2xl font-extrabold leading-snug sm:text-4xl">
              Movies that <span className="grad-kinetic">watch you back.</span>
            </p>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
              The old-school witchcraft vault now plays itself, TikTok-style: one movie auto-starts,
              swipe up and the next one begins. The scares that kept your village awake — on loop, free.
            </p>
            <span className="btn-neon mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 font-display text-sm font-bold tracking-wide transition-all">
              <Play className="h-4 w-4" />
              Start watching
              <ChevronUp className="h-4 w-4 animate-bounce" />
            </span>
          </div>
        </Link>
      </section>

      {/* COMEDY WIRE — marquee of joke chips */}
      <section className="relative">
        <SectionHead
          index="04"
          eyebrow="Signal boost · comedy channel"
          title="The Comedy Wire"
          action="Open jokes"
          onAction={() => navigate({ name: "jokes" })}
        />
        <div className="marquee-mask overflow-hidden">
          <div className="animate-marquee flex w-max gap-3">
            {[...allJokes.slice(0, 6), ...allJokes.slice(0, 6)].map((j, i) => (
              <button
                key={`${j.id}-${i}`}
                onClick={() => navigate({ name: "jokes" })}
                className="glass flex max-w-[340px] shrink-0 items-start gap-3 rounded-2xl px-4 py-3 text-left transition-colors hover:border-fuchsia-400/40"
              >
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-fuchsia-500/15 font-display text-[11px] font-bold text-fuchsia-300">
                  {(i % 6) + 1}
                </span>
                <span className="min-w-0">
                  <span className="line-clamp-1 block text-xs font-semibold text-foreground/90">{j.setup}</span>
                  <span className="mt-0.5 block text-[11px] text-cyan-300/90">{j.punchline}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* COMMUNITY SPOTLIGHT — live from the Writers' Arena */}
      <CommunitySpotlight />

      {/* PORTALS */}
      <section>
        <SectionHead index="06" eyebrow="Explore the network" title="More worlds to enter" />
        <div className="grid gap-4 sm:grid-cols-2">
          <PortalCard
            href="/community"
            icon={<Users className="h-5 w-5" />}
            iconCls="bg-gradient-to-br from-violet-600 to-indigo-600 shadow-[0_0_22px_-6px_oklch(0.62_0.25_295/0.9)]"
            title="Community stories"
            body="Real stories from VibeTales readers — fresh voices every week."
            cta="Open the shelf"
            ctaCls="text-violet-300"
          />
          <PortalCard
            href="/premium-stories"
            icon={<Gem className="h-5 w-5" />}
            iconCls="btn-gold"
            title="Premium shelf"
            body="The strongest stories, on sale at 500 FCFA. Writers get a cut of every sale."
            cta="See what's on sale"
            ctaCls="text-amber-300"
          />
          <PortalCard
            href="/markets"
            icon={<TrendingUp className="h-5 w-5" />}
            iconCls="bg-gradient-to-br from-emerald-500 to-teal-600 shadow-[0_0_22px_-6px_oklch(0.7_0.17_162/0.9)]"
            title="Market prices"
            body="Cocoa, coffee, palm oil — today's world prices, converted to FCFA for you."
            cta="Open the feeds"
            ctaCls="text-emerald-300"
          />
          <PortalCard
            href="/write"
            icon={<PenLine className="h-5 w-5" />}
            iconCls="bg-gradient-to-br from-fuchsia-600 to-rose-600 shadow-[0_0_22px_-6px_oklch(0.72_0.19_328/0.9)]"
            title="Write for VibeTales"
            body="Send your story. If it's a hit, we sell it premium and split the money with you."
            cta="Start writing"
            ctaCls="text-fuchsia-300"
          />
          <PortalCard
            href="/tales"
            icon={<BookHeart className="h-5 w-5" />}
            iconCls="bg-gradient-to-br from-amber-500 to-rose-600 shadow-[0_0_22px_-6px_oklch(0.78_0.16_60/0.9)]"
            title="Tales — serials & books"
            body="Original serials with cliffhanger endings, plus 20 whole books free — Austen, the Brontës, the original Grimm and Andersen fairy tales, African folklore. And the classics vault."
            cta="Start binging"
            ctaCls="text-amber-300"
          />
          <PortalCard
            href="/library"
            icon={<LibraryBig className="h-5 w-5" />}
            iconCls="bg-gradient-to-br from-cyan-500 to-blue-600 shadow-[0_0_22px_-6px_oklch(0.70_0.15_230/0.9)]"
            title="Bibliothèque"
            body="The study — search books in English & French and keep your PDFs right on your device."
            cta="Open the library"
            ctaCls="text-cyan-300"
          />
        </div>
      </section>

      <SponsoredLink />
    </div>
  );
}

/* ============================================================
   COMMUNITY SPOTLIGHT — the newest voices from the Writers'
   Arena, fetched live from /api/community/latest. Hidden
   entirely when the shelf is empty or the DB is offline.
   ============================================================ */
type LatestStory = {
  id: number;
  title: string;
  author: string;
  authorUsername: string | null;
  genre: string | null;
  excerpt: string;
  createdAt: string;
};

function CommunitySpotlight() {
  const [stories, setStories] = useState<LatestStory[] | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch("/api/community/latest", { cache: "no-store" });
        const data = await res.json().catch(() => ({}));
        if (alive && res.ok && data.ok) setStories((data.stories as LatestStory[]) ?? []);
      } catch {
        if (alive) setStories([]); // offline — hide quietly
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  if (!stories || stories.length === 0) return null;

  return (
    <section>
      <SectionHead
        index="05"
        eyebrow="Fresh voices · the Writers' Arena"
        title="Community spotlight"
        action="Open the shelf"
        onAction={() => {
          window.location.href = "/community";
        }}
      />
      <div className="grid gap-3 sm:grid-cols-3">
        {stories.map((s, i) => (
          <Link
            key={s.id}
            href="/community"
            className="glass glass-top card-neon group relative overflow-hidden rounded-2xl p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 font-display text-[11px] font-bold text-white shadow-[0_0_12px_-2px_oklch(0.67_0.26_315/0.7)]">
                  {(s.authorUsername || s.author).slice(0, 1).toUpperCase()}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-xs font-bold text-foreground/90">{s.author}</span>
                  <span className="block text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                    {s.genre ?? "Community"}
                  </span>
                </span>
              </span>
              {i === 0 && <span className="live-dot" style={{ width: 6, height: 6 }} />}
            </div>
            <p className="mt-3 line-clamp-1 font-display text-sm font-bold">{s.title}</p>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{s.excerpt}</p>
            <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-cyan-300">
              Read free
              <ChevronRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function PortalCard({
  href,
  icon,
  iconCls,
  title,
  body,
  cta,
  ctaCls,
}: {
  href: string;
  icon: React.ReactNode;
  iconCls: string;
  title: string;
  body: string;
  cta: string;
  ctaCls: string;
}) {
  return (
    <Link href={href} className="glass glass-top card-neon group relative overflow-hidden rounded-2xl p-5">
      <div className="flex items-start justify-between">
        <span className={`flex h-11 w-11 items-center justify-center rounded-xl text-white ${iconCls}`}>
          {icon}
        </span>
        <Radio className="h-4 w-4 text-muted-foreground/40 transition-colors group-hover:text-cyan-300" />
      </div>
      <p className="mt-3.5 font-display font-bold">{title}</p>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{body}</p>
      <span className={`mt-3 inline-flex items-center gap-1 text-xs font-bold tracking-wide ${ctaCls}`}>
        {cta}
        <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  );
}

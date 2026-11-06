"use client";

// ============================================================
// Stories & Series v2 — poster grid for browsing, a cinematic
// detail stage for each story, and an episode timeline with
// free / locked nodes.
// ============================================================
import { useVibe } from "@/lib/store";
import { dramaSeries, aiSeries, series as allSeries, getSeries } from "@/content";
import { useMergedEpisodes, useSeriesUnlocked, useEpisodeSync, type MergedEpisode } from "@/lib/episodes";
import { GENRES, genresFor, seriesIsMature } from "@/lib/genres";
import { SeriesCover } from "./home";
import { VibeMark } from "./mark";
import { SponsoredLink } from "./monetize";
import { MatureBadge, MatureGate } from "./mature-gate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, Lock, ArrowLeft, CheckCircle2, Heart, Search, Zap, Users, GraduationCap, Feather, Wand2, Flame, Play } from "lucide-react";
import { cn } from "@/lib/utils";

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

export function ListView({ category, genre }: { category: "DRAMA" | "AI" | "ALL"; genre?: string }) {
  const navigate = useVibe((s) => s.navigate);
  const matureOk = useVibe((s) => s.matureOk);
  const setMatureOk = useVibe((s) => s.setMatureOk);
  useEpisodeSync();

  const base = category === "DRAMA" ? dramaSeries : category === "AI" ? aiSeries : allSeries;
  const activeGenre = genre && genre !== "All" ? genre : undefined;
  const list = activeGenre ? base.filter((s) => genresFor(s.id).includes(activeGenre)) : base;

  const heading = activeGenre
    ? activeGenre
    : category === "DRAMA"
      ? "Stories"
      : category === "AI"
        ? "Short stories"
        : "All stories";
  const sub = activeGenre
    ? GENRES.find((g) => g.name === activeGenre)?.blurb ?? ""
    : category === "DRAMA"
      ? "Episode-by-episode. Every chapter ends on a cliffhanger."
      : category === "AI"
        ? "Fast, gripping mini-episodes — made for bingeing."
        : "Everything on the shelf — pick a genre below to narrow it down.";

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl border border-white/[0.09] bg-white/[0.02] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-14 -top-20 h-52 w-52 rounded-full bg-[radial-gradient(circle,oklch(0.62_0.25_295/0.4),transparent_65%)] blur-3xl" />
        <div className="relative">
          <p className="eyebrow mb-2">The shelf</p>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            <span className="grad-kinetic">{heading}</span>
          </h1>
          <p className="mt-2 max-w-lg text-sm text-muted-foreground">{sub}</p>
        </div>
      </div>

      {/* genre chips */}
      <div className="-mx-4 overflow-x-auto px-4 pb-1">
        <div className="flex w-max items-center gap-2">
          <button
            onClick={() => navigate({ name: "list", category })}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              !activeGenre
                ? "border-violet-500 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white"
                : "border-border/60 bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            All
          </button>
          {GENRES.map((g) => {
            const Icon = genreIcons[g.icon];
            const active = activeGenre === g.name;
            return (
              <button
                key={g.name}
                onClick={() => navigate({ name: "list", category, genre: g.name })}
                className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active ? g.chipActive : `${g.chip} hover:brightness-125`
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {g.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* 18+ confirm for the Mature shelf — needed once per device */}
      {activeGenre === "Mature" && !matureOk && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-500/30 bg-red-600/10 p-4">
          <p className="text-sm leading-relaxed text-foreground/90">
            <span className="font-bold text-red-400">18+ shelf.</span> These
            stories carry mature themes for adult readers only. Confirm your
            age once and the shelf opens on this device.
          </p>
          <Button
            size="sm"
            onClick={() => setMatureOk(true)}
            className="bg-red-600 font-semibold text-white hover:bg-red-500"
          >
            I am 18 or older
          </Button>
        </div>
      )}

      {/* poster grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((s) => (
          <SeriesPosterCard key={s.id} id={s.id} />
        ))}
        {list.length === 0 && (
          <p className="rounded-xl border border-dashed border-border/60 bg-card p-6 text-center text-sm text-muted-foreground sm:col-span-2 lg:col-span-3">
            Nothing in this genre yet — new stories land every week.
          </p>
        )}
      </div>

      <SponsoredLink />
    </div>
  );
}

function SeriesPosterCard({ id }: { id: string }) {
  const navigate = useVibe((s) => s.navigate);
  const matureOk = useVibe((s) => s.matureOk);
  const s = getSeries(id);
  const episodes = useMergedEpisodes(s);
  const open = useSeriesUnlocked(id);

  if (!s) return null;
  const minutes = episodes.reduce((a, e) => a + e.minutes, 0);
  const hasLocked = episodes.some((e) => e.locked);
  const mature = seriesIsMature(s.id);
  const blurred = mature && !matureOk;

  return (
    <button
      onClick={() => navigate({ name: "series", id: s.id })}
      className="glass card-neon group overflow-hidden rounded-2xl text-left"
    >
      <div className="relative">
        <div className={cn(blurred && "blur-[6px] saturate-50")}>
          <SeriesCover gradient={s.gradient} icon={s.icon} size="lg" letter={s.title} />
        </div>
        {blurred && (
          <span className="absolute inset-0 flex items-center justify-center">
            <MatureBadge className="bg-background/80" />
          </span>
        )}
        {open && (
          <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/25 backdrop-blur">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </span>
        )}
        {/* hover play orb */}
        <span className="absolute bottom-3 right-3 flex h-10 w-10 translate-y-2 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white opacity-0 shadow-[0_0_20px_-4px_oklch(0.67_0.26_315/0.9)] transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <Play className="ml-0.5 h-4 w-4" />
        </span>
      </div>
      <div className="space-y-1.5 p-4">
        <div className="flex items-center gap-2">
          <p className="truncate font-display text-sm font-bold">{s.title}</p>
          {mature && <MatureBadge />}
        </div>
        <p className="line-clamp-2 min-h-8 text-xs leading-relaxed text-muted-foreground">{s.tagline}</p>
        <div className="flex items-center gap-2 pt-0.5 text-[11px] text-muted-foreground">
          <Clock className="h-3 w-3" /> {minutes} min
          <span className="opacity-40">·</span> {episodes.length} eps
          {hasLocked && <Lock className="h-3 w-3 text-amber-400" />}
        </div>
      </div>
    </button>
  );
}

export function SeriesView({ id }: { id: string }) {
  const navigate = useVibe((s) => s.navigate);
  const progress = useVibe((s) => s.progress);
  const matureOk = useVibe((s) => s.matureOk);
  useEpisodeSync();

  const s = getSeries(id);
  const episodes = useMergedEpisodes(s);
  const open = useSeriesUnlocked(id);

  if (!s) {
    return <p className="text-muted-foreground">Series not found.</p>;
  }

  const lastRead = progress[s.id] ?? 0;
  const lastReadEp = episodes.find((e) => e.n === lastRead);
  const showContinue = lastRead > 0 && episodes.some((e) => e.n === lastRead) && lastRead !== episodes[episodes.length - 1]?.n;
  const mature = seriesIsMature(s.id);
  const minutes = episodes.reduce((a, e) => a + e.minutes, 0);

  return (
    <div className="space-y-6">
      {mature && !matureOk && (
        <MatureGate onDecline={() => navigate({ name: "home" })} />
      )}
      <button
        onClick={() => navigate({ name: "home" })}
        className="flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      {/* cinematic stage */}
      <section className="relative overflow-hidden rounded-3xl border border-white/[0.09]">
        <div className={`relative flex h-56 items-end bg-gradient-to-br p-6 sm:h-72 sm:p-8 ${s.gradient}`}>
          <div className="grid-overlay absolute inset-0 opacity-60" />
          <div className="scanlines absolute inset-0 opacity-30" />
          <span className="absolute right-6 top-6 block scale-75 opacity-80 sm:right-8 sm:top-8 sm:scale-100">
            <VibeMark size={88} orbit={false} glow={false} />
          </span>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[oklch(0.12_0.024_290/0.95)] to-transparent" />
          <div className="relative">
            <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.3em] text-white/75">
              VibeTales original · {episodes.length} episodes · {minutes} min
            </p>
            <h1 className="max-w-xl font-display text-3xl font-extrabold leading-tight text-white drop-shadow-[0_2px_18px_oklch(0.1_0.02_290/0.7)] sm:text-5xl">
              {s.title}
            </h1>
          </div>
        </div>
        <div className="space-y-4 bg-white/[0.02] p-5 sm:p-6">
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">{s.tagline}</p>
          <div className="flex flex-wrap gap-1.5">
            {genresFor(s.id).map((gname) => {
              const g = GENRES.find((x) => x.name === gname);
              return g ? (
                <Badge key={gname} variant="outline" className={`text-[11px] font-semibold ${g.chip}`}>
                  {gname}
                </Badge>
              ) : null;
            })}
            {s.tags.map((t) => (
              <Badge key={t} variant="secondary" className="text-[11px]">
                {t}
              </Badge>
            ))}
          </div>
          {showContinue && lastReadEp && (
            <Button
              onClick={() => navigate({ name: "reader", id: s.id, ep: lastReadEp.n })}
              className="btn-neon h-11 w-full rounded-full font-display text-sm font-bold tracking-wide sm:w-auto sm:px-8"
            >
              <Play className="mr-2 h-4 w-4" />
              Continue — Episode {lastReadEp.n}: {lastReadEp.title}
            </Button>
          )}
        </div>
      </section>

      {/* episode timeline */}
      <section className="space-y-1">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Episode timeline
        </h2>
        <div className="relative space-y-2">
          {episodes.map((e: MergedEpisode, i) => {
            const locked = e.locked && !open;
            const isLast = i === episodes.length - 1;
            return (
              <div key={`${e.extra ? "x" : "s"}-${e.n}`} className="relative flex gap-3">
                {/* the line */}
                <div className="relative flex w-10 shrink-0 flex-col items-center">
                  <span
                    className={cn(
                      "z-10 flex h-9 w-9 items-center justify-center rounded-full border font-mono text-xs font-bold",
                      locked
                        ? "border-amber-500/50 bg-amber-500/10 text-amber-400"
                        : "border-violet-500/40 bg-violet-500/10 text-violet-200",
                    )}
                  >
                    {locked ? <Lock className="h-3.5 w-3.5" /> : String(e.n).padStart(2, "0")}
                  </span>
                  {!isLast && <span className="absolute top-9 bottom-[-8px] w-px bg-gradient-to-b from-violet-500/40 to-white/[0.05]" />}
                </div>
                <button
                  onClick={() => navigate({ name: "reader", id: s.id, ep: e.n })}
                  className={cn(
                    "mb-2 flex-1 rounded-xl border p-3.5 text-left transition-all hover:translate-x-0.5",
                    locked
                      ? "border-amber-500/25 bg-amber-500/[0.04] hover:border-amber-500/50"
                      : "border-white/[0.07] bg-white/[0.03] hover:border-violet-500/40",
                  )}
                >
                  <p className="truncate font-display text-sm font-bold">{e.title}</p>
                  <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{e.hook}</p>
                  <p className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground/80">
                    {e.minutes} min read
                    {locked && <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-1.5 py-px text-[9px] font-bold text-amber-300">500 FCFA</span>}
                    {e.extra && <span className="rounded-full bg-fuchsia-500/15 px-1.5 py-px text-[9px] font-bold uppercase text-fuchsia-300">New</span>}
                  </p>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <SponsoredLink />
    </div>
  );
}

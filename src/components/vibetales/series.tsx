"use client";

import { useVibe } from "@/lib/store";
import { dramaSeries, aiSeries, series as allSeries, getSeries } from "@/content";
import { useMergedEpisodes, useSeriesUnlocked, useEpisodeSync, type MergedEpisode } from "@/lib/episodes";
import { GENRES, genresFor, seriesIsMature } from "@/lib/genres";
import { SeriesCover } from "./home";
import { SponsoredLink } from "./monetize";
import { MatureBadge, MatureGate } from "./mature-gate";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, Lock, ArrowLeft, CheckCircle2, Heart, Search, Zap, Users, GraduationCap, Feather, Wand2, Flame } from "lucide-react";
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
      <div>
        <h1 className="text-2xl font-bold">{heading}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{sub}</p>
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

      <div className="space-y-4">
        {list.map((s) => (
          <SeriesListCard key={s.id} id={s.id} />
        ))}
        {list.length === 0 && (
          <p className="rounded-xl border border-dashed border-border/60 bg-card p-6 text-center text-sm text-muted-foreground">
            Nothing in this genre yet — new stories land every week.
          </p>
        )}
      </div>

      <SponsoredLink />
    </div>
  );
}

function SeriesListCard({ id }: { id: string }) {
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
      className="flex w-full items-center gap-4 rounded-xl border border-border/60 bg-card p-4 text-left transition-colors hover:border-violet-500/40"
    >
      <div className="w-24 shrink-0 sm:w-32">
        <div className="relative">
          <div className={cn(blurred && "blur-[5px] saturate-50")}>
            <SeriesCover gradient={s.gradient} icon={s.icon} />
          </div>
          {blurred && (
            <span className="absolute inset-0 flex items-center justify-center">
              <MatureBadge className="bg-background/80" />
            </span>
          )}
        </div>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate font-semibold">{s.title}</p>
          {mature && <MatureBadge />}
          {open && <CheckCircle2 className="h-4 w-4 shrink-0 text-fuchsia-400" />}
        </div>
        <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{s.tagline}</p>
        <div className="mt-2 flex items-center gap-2 text-[11px] text-muted-foreground">
          <Clock className="h-3 w-3" /> {minutes} min
          <span>·</span> {episodes.length} episodes
          {hasLocked && (
            <Badge variant="outline" className="h-5 border-amber-500/40 px-1.5 text-[10px] text-amber-500">
              Premium
            </Badge>
          )}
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

      <section className="overflow-hidden rounded-2xl border border-border/60">
        <SeriesCover gradient={s.gradient} icon={s.icon} size="lg" />
        <div className="space-y-2 p-5">
          <h1 className="text-2xl font-bold">{s.title}</h1>
          <p className="text-sm text-muted-foreground">{s.tagline}</p>
          <div className="flex flex-wrap gap-1.5 pt-1">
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
            <Badge variant="secondary" className="text-[11px]">
              {episodes.reduce((a, e) => a + e.minutes, 0)} min total
            </Badge>
            <Badge variant="secondary" className="text-[11px]">
              {episodes.length} episodes
            </Badge>
          </div>
        </div>
      </section>

      {showContinue && lastReadEp && (
        <Button
          onClick={() => navigate({ name: "reader", id: s.id, ep: lastReadEp.n })}
          className="w-full btn-gold font-bold text-[#241604]"
        >
          Continue — Episode {lastReadEp.n}: {lastReadEp.title}
        </Button>
      )}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Episodes</h2>
        {episodes.map((e: MergedEpisode) => {
          const locked = e.locked && !open;
          return (
            <button
              key={`${e.extra ? "x" : "s"}-${e.n}`}
              onClick={() => navigate({ name: "reader", id: s.id, ep: e.n })}
              className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left transition-colors ${
                locked
                  ? "border-amber-500/25 bg-amber-500/[0.04] hover:border-amber-500/50"
                  : "border-border/60 bg-card hover:border-violet-500/40"
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                  locked ? "bg-amber-500/15 text-amber-500" : "bg-accent text-foreground"
                }`}
              >
                {locked ? <Lock className="h-4 w-4" /> : e.n}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{e.title}</p>
                <p className="line-clamp-1 text-xs text-muted-foreground">{e.hook}</p>
                <p className="mt-1 text-[11px] text-muted-foreground/80">
                  {e.minutes} min read{locked ? " · Premium" : ""}
                  {e.extra ? " · New" : ""}
                </p>
              </div>
              {locked && (
                <Badge className="shrink-0 bg-amber-500 text-black hover:bg-amber-500">500 FCFA</Badge>
              )}
            </button>
          );
        })}
      </section>

      <SponsoredLink />
    </div>
  );
}

"use client";

import { useVibe } from "@/lib/store";
import { dramaSeries, aiSeries, getSeries } from "@/content";
import { useMergedEpisodes, useSeriesUnlocked, useEpisodeSync, type MergedEpisode } from "@/lib/episodes";
import { SeriesCover } from "./home";
import { SponsoredLink } from "./monetize";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, Lock, ArrowLeft, CheckCircle2 } from "lucide-react";

export function ListView({ category }: { category: "DRAMA" | "AI" }) {
  const navigate = useVibe((s) => s.navigate);
  useEpisodeSync();
  const list = category === "DRAMA" ? dramaSeries : aiSeries;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          {category === "DRAMA" ? "Drama series" : "Drama series — short and fast"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {category === "DRAMA"
            ? "Episode-by-episode. Every chapter ends on a cliffhanger."
            : "Fast, gripping mini-episodes — made for bingeing."}
        </p>
      </div>

      <div className="space-y-4">
        {list.map((s) => (
          <SeriesListCard key={s.id} id={s.id} />
        ))}
      </div>

      <SponsoredLink />
    </div>
  );
}

function SeriesListCard({ id }: { id: string }) {
  const navigate = useVibe((s) => s.navigate);
  const s = getSeries(id);
  const episodes = useMergedEpisodes(s);
  const open = useSeriesUnlocked(id);

  if (!s) return null;
  const minutes = episodes.reduce((a, e) => a + e.minutes, 0);
  const hasLocked = episodes.some((e) => e.locked);

  return (
    <button
      onClick={() => navigate({ name: "series", id: s.id })}
      className="flex w-full items-center gap-4 rounded-xl border border-border/60 bg-card p-4 text-left transition-colors hover:border-amber-500/40"
    >
      <div className="w-24 shrink-0 sm:w-32">
        <SeriesCover gradient={s.gradient} icon={s.icon} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate font-semibold">{s.title}</p>
          {open && <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-500" />}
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

  return (
    <div className="space-y-6">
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
          className="w-full bg-amber-500 font-semibold text-black hover:bg-amber-400"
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
                  : "border-border/60 bg-card hover:border-amber-500/40"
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

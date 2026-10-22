"use client";

import { useVibe, isUnlocked } from "@/lib/store";
import { dramaSeries, aiSeries, getSeries, totalMinutes } from "@/content";
import { SeriesCover } from "./home";
import { AdSlot, SponsoredLink } from "./monetize";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, Lock, ArrowLeft, CheckCircle2 } from "lucide-react";

export function ListView({ category }: { category: "DRAMA" | "AI" }) {
  const navigate = useVibe((s) => s.navigate);
  const unlocked = useVibe((s) => s.unlocked);
  const list = category === "DRAMA" ? dramaSeries : aiSeries;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          {category === "DRAMA" ? "Drama series" : "AI drama scripts"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {category === "DRAMA"
            ? "Episode-by-episode. Every chapter ends on a cliffhanger."
            : "Free one-minute scripts — film them with AI video tools."}
        </p>
      </div>

      <div className="space-y-4">
        {list.map((s) => (
          <button
            key={s.id}
            onClick={() => navigate({ name: "series", id: s.id })}
            className="flex w-full items-center gap-4 rounded-xl border border-border/60 bg-card p-4 text-left transition-colors hover:border-amber-500/40"
          >
            <div className="w-24 shrink-0 sm:w-32">
              <SeriesCover gradient={s.gradient} icon={s.icon} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="truncate font-semibold">{s.title}</p>
                {isUnlocked(unlocked, s.id) && (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-500" />
                )}
              </div>
              <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{s.tagline}</p>
              <div className="mt-2 flex items-center gap-2 text-[11px] text-muted-foreground">
                <Clock className="h-3 w-3" /> {totalMinutes(s)} min
                <span>·</span> {s.episodes.length} episodes
                {s.episodes.some((e) => e.premium) && (
                  <Badge variant="outline" className="h-5 border-amber-500/40 px-1.5 text-[10px] text-amber-500">
                    Premium
                  </Badge>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>

      <AdSlot variant="banner" />
      <SponsoredLink />
    </div>
  );
}

export function SeriesView({ id }: { id: string }) {
  const navigate = useVibe((s) => s.navigate);
  const progress = useVibe((s) => s.progress);
  const unlocked = useVibe((s) => s.unlocked);
  const s = getSeries(id);

  if (!s) {
    return <p className="text-muted-foreground">Series not found.</p>;
  }

  const lastRead = progress[s.id] ?? 0;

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
              {totalMinutes(s)} min total
            </Badge>
          </div>
        </div>
      </section>

      {lastRead > 0 && lastRead < s.episodes.length && (
        <Button
          onClick={() => navigate({ name: "reader", id: s.id, ep: lastRead })}
          className="w-full bg-amber-500 font-semibold text-black hover:bg-amber-400"
        >
          Continue — Episode {lastRead}
        </Button>
      )}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Episodes
        </h2>
        {s.episodes.map((e) => {
          const locked = !!e.premium && !isUnlocked(unlocked, s.id);
          return (
            <button
              key={e.n}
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
                </p>
              </div>
              {locked && (
                <Badge className="shrink-0 bg-amber-500 text-black hover:bg-amber-500">500 FCFA</Badge>
              )}
            </button>
          );
        })}
      </section>

      <AdSlot variant="banner" />
      <SponsoredLink />
    </div>
  );
}

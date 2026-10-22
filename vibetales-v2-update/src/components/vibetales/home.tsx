"use client";

import Link from "next/link";
import { useVibe, isUnlocked } from "@/lib/store";
import { dramaSeries, aiSeries, totalMinutes, allJokes } from "@/content";
import { AdSlot, SponsoredLink } from "./monetize";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, Flame, Sparkles, Laugh, ChevronRight, Lock, Users, PenLine } from "lucide-react";

const icons = {
  flame: Flame,
  crown: Flame,
  door: Flame,
  sparkles: Sparkles,
};

export function SeriesCover({
  gradient,
  icon,
  size = "md",
}: {
  gradient: string;
  icon: keyof typeof icons;
  size?: "md" | "lg";
}) {
  const Icon = icons[icon];
  const h = size === "lg" ? "h-36" : "h-28";
  return (
    <div
      className={`relative flex ${h} items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br ${gradient}`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(255,255,255,0.12),transparent_55%)]" />
      <Icon className="h-10 w-10 text-white/80" />
    </div>
  );
}

export function HomeView() {
  const navigate = useVibe((s) => s.navigate);
  const progress = useVibe((s) => s.progress);
  const unlocked = useVibe((s) => s.unlocked);

  const continueId = Object.keys(progress)[0];
  const continueSeries = continueId
    ? [...dramaSeries, ...aiSeries].find((s) => s.id === continueId)
    : undefined;
  const continueEp = continueSeries ? progress[continueSeries.id] : 0;

  const hot = dramaSeries[0];

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="overflow-hidden rounded-2xl border border-border/60 bg-gradient-to-br from-amber-500/15 via-background to-rose-500/10 p-6">
        <Badge className="bg-amber-500 text-black hover:bg-amber-500">
          <Flame className="mr-1 h-3 w-3" /> Tonight&apos;s binge
        </Badge>
        <h1 className="mt-3 text-2xl font-bold leading-tight sm:text-3xl">
          {hot.title}
        </h1>
        <p className="mt-2 max-w-lg text-sm text-muted-foreground">{hot.tagline}</p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button
            onClick={() => navigate({ name: "series", id: hot.id })}
            className="bg-amber-500 font-semibold text-black hover:bg-amber-400"
          >
            Start Episode 1 <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" /> {totalMinutes(hot)} min ·{" "}
            {hot.episodes.length} episodes
          </div>
        </div>
      </section>

      {/* Continue reading */}
      {continueSeries && continueEp > 0 && (
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Continue reading
          </h2>
          <button
            onClick={() => navigate({ name: "reader", id: continueSeries.id, ep: continueEp })}
            className="flex w-full items-center gap-4 rounded-xl border border-border/60 bg-card p-4 text-left transition-colors hover:border-amber-500/40"
          >
            <div className="w-20 shrink-0">
              <SeriesCover gradient={continueSeries.gradient} icon={continueSeries.icon} />
            </div>
            <div className="min-w-0">
              <p className="truncate font-semibold">{continueSeries.title}</p>
              <p className="text-xs text-muted-foreground">
                Episode {continueEp} of {continueSeries.episodes.length}
              </p>
              <p className="mt-1 line-clamp-1 text-xs text-amber-500/80">
                {continueSeries.episodes[continueEp - 1]?.hook}
              </p>
            </div>
          </button>
        </section>
      )}

      <AdSlot variant="banner" />

      {/* Drama series */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Drama series
          </h2>
          <button
            onClick={() => navigate({ name: "list", category: "DRAMA" })}
            className="text-xs font-medium text-amber-500 hover:underline"
          >
            See all
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {dramaSeries.map((s) => (
            <button
              key={s.id}
              onClick={() => navigate({ name: "series", id: s.id })}
              className="group overflow-hidden rounded-xl border border-border/60 bg-card text-left transition-colors hover:border-amber-500/40"
            >
              <SeriesCover gradient={s.gradient} icon={s.icon} />
              <div className="space-y-1.5 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate font-semibold">{s.title}</p>
                  {s.episodes.some((e) => e.premium) && (
                    <Lock className="h-3.5 w-3.5 shrink-0 text-amber-500/70" />
                  )}
                </div>
                <p className="line-clamp-2 text-xs text-muted-foreground">{s.tagline}</p>
                <div className="flex items-center gap-2 pt-1 text-[11px] text-muted-foreground">
                  <Clock className="h-3 w-3" /> {totalMinutes(s)} min
                  {isUnlocked(unlocked, s.id) && (
                    <Badge variant="outline" className="h-5 border-amber-500/40 px-1.5 text-[10px] text-amber-500">
                      Unlocked
                    </Badge>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* AI drama scripts */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" /> AI drama shorts
          </h2>
          <span className="text-[11px] text-muted-foreground">free</span>
        </div>
        <button
          onClick={() => navigate({ name: "series", id: aiSeries[0].id })}
          className="flex w-full items-center gap-4 rounded-xl border border-border/60 bg-card p-4 text-left transition-colors hover:border-amber-500/40"
        >
          <div className="w-20 shrink-0">
            <SeriesCover gradient={aiSeries[0].gradient} icon="sparkles" />
          </div>
          <div>
            <p className="font-semibold">{aiSeries[0].title}</p>
            <p className="text-xs text-muted-foreground">{aiSeries[0].tagline}</p>
            <p className="mt-1 text-[11px] text-amber-500/80">
              Film them with AI video tools, post as your series
            </p>
          </div>
        </button>
      </section>

      {/* Jokes preview */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            <Laugh className="h-3.5 w-3.5 text-amber-500" /> Fresh jokes
          </h2>
          <button
            onClick={() => navigate({ name: "jokes" })}
            className="text-xs font-medium text-amber-500 hover:underline"
          >
            See all
          </button>
        </div>
        <div className="space-y-3">
          {allJokes.slice(0, 3).map((j) => (
            <div key={j.id} className="rounded-xl border border-border/60 bg-card p-4">
              <p className="text-sm">{j.setup}</p>
              <p className="mt-1.5 text-sm font-medium text-amber-500/90">{j.punchline}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Community + Write for us */}
      <section className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/community"
          className="group rounded-xl border border-border/60 bg-card p-5 transition-colors hover:border-amber-500/40"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500 to-rose-600">
            <Users className="h-5 w-5 text-white" />
          </span>
          <p className="mt-3 font-semibold">Community stories</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Real stories from VibeTales readers — fresh voices every week.
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-amber-500">
            Open the shelf
            <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
        <Link
          href="/write"
          className="group rounded-xl border border-border/60 bg-card p-5 transition-colors hover:border-amber-500/40"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-rose-500 to-amber-600">
            <PenLine className="h-5 w-5 text-white" />
          </span>
          <p className="mt-3 font-semibold">Write for VibeTales</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Send your story. If it&apos;s a hit, we sell it premium and split the money with you.
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-amber-500">
            Start writing
            <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
      </section>

      <SponsoredLink />
    </div>
  );
}

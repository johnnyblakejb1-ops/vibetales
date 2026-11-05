"use client";

import Link from "next/link";
import { useVibe, allUnlocked } from "@/lib/store";
import { dramaSeries, aiSeries, totalMinutes, allJokes } from "@/content";
import { GENRES, genresFor } from "@/lib/genres";
import { SponsoredLink } from "./monetize";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, Flame, Sparkles, Laugh, ChevronRight, ChevronUp, Lock, Users, PenLine, Clapperboard, Gem, TrendingUp, BookOpenText, Play, Heart, Search, Zap, GraduationCap, Feather, LibraryBig, Wand2 } from "lucide-react";

const icons = {
  flame: Flame,
  crown: Flame,
  door: Flame,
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

/** One icon chip in the top quick-jump row. */
function QuickIcon({
  onClick,
  icon,
  label,
}: {
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-1.5 rounded-xl border border-border/60 bg-card py-3 transition-colors hover:border-amber-500/40"
    >
      {icon}
      <span className="text-[11px] font-semibold">{label}</span>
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

  const hot = dramaSeries[0];

  return (
    <div className="space-y-8">
      {/* Quick jump icons — the top screen row */}
      <nav aria-label="Quick jump" className="grid grid-cols-4 gap-2">
        <QuickIcon onClick={() => navigate({ name: "list", category: "ALL" })} icon={<BookOpenText className="h-5 w-5" />} label="Stories" />
        <Link
          href="/series"
          className="flex flex-col items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/[0.08] py-3 transition-colors hover:bg-amber-500/[0.16]"
        >
          <Clapperboard className="h-5 w-5 text-amber-500" />
          <span className="text-[11px] font-semibold text-amber-500">Watch</span>
        </Link>
        <QuickIcon onClick={() => navigate({ name: "library" })} icon={<LibraryBig className="h-5 w-5" />} label={library.length > 0 ? `Library · ${library.length}` : "Library"} />
        <Link
          href="/community"
          className="flex flex-col items-center gap-1.5 rounded-xl border border-border/60 bg-card py-3 transition-colors hover:border-amber-500/40"
        >
          <Users className="h-5 w-5" />
          <span className="text-[11px] font-semibold">Community</span>
        </Link>
      </nav>

      {/* Browse by genre */}
      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Browse by genre
        </h2>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {GENRES.map((g) => {
            const Icon = genreIcons[g.icon];
            const count = [...dramaSeries, ...aiSeries].filter((s) => genresFor(s.id).includes(g.name)).length;
            return (
              <button
                key={g.name}
                onClick={() => navigate({ name: "list", category: "ALL", genre: g.name })}
                className={`group relative overflow-hidden rounded-xl bg-gradient-to-br ${g.card} p-4 text-left transition-transform active:scale-[0.98]`}
              >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_15%,rgba(255,255,255,0.18),transparent_50%)]" />
                {g.mature && (
                  <span className="absolute right-2 top-2 rounded-full bg-black/45 px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-white backdrop-blur">
                    18+
                  </span>
                )}
                <div className="relative">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 backdrop-blur">
                    <Icon className="h-4 w-4 text-white" />
                  </span>
                  <p className="mt-2.5 font-bold text-white">{g.name}</p>
                  <p className="text-[11px] leading-snug text-white/70">
                    {count === 0 ? "Coming soon" : `${count} stor${count === 1 ? "y" : "ies"}`}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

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

      {/* Featured stories (reading) */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Featured stories
          </h2>
          <button
            onClick={() => navigate({ name: "list", category: "ALL" })}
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
                  {allUnlocked(unlocked, serverUnlocked, s.id) && (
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

      {/* Drama Series — the movie feed */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            <Clapperboard className="h-3.5 w-3.5 text-amber-500" /> Drama Series
          </h2>
          <span className="text-[11px] text-muted-foreground">watch · swipe · repeat</span>
        </div>
        <Link
          href="/series"
          className="group relative block overflow-hidden rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/15 via-rose-500/10 to-purple-500/15 p-6 transition-colors hover:border-amber-500/60"
        >
          <div className="pointer-events-none absolute -right-4 -top-10 flex h-36 w-36 items-center justify-center rounded-full bg-gradient-to-br from-amber-500/25 to-rose-500/25 blur-2xl" />
          <div className="relative">
            <Badge className="bg-rose-500 text-white hover:bg-rose-500">
              <Flame className="mr-1 h-3 w-3" /> Now streaming
            </Badge>
            <p className="mt-3 text-xl font-bold leading-snug sm:text-2xl">
              Movies you can&apos;t stop watching
            </p>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              Binge drama series one swipe at a time. Finish an episode and the next one plays
              itself. The feed learns what grips you and keeps it coming.
            </p>
            <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-amber-500 px-4 py-2 text-sm font-semibold text-black transition-colors group-hover:bg-amber-400">
              <Play className="h-4 w-4" />
              Start watching
              <ChevronUp className="h-4 w-4 animate-bounce" />
            </span>
          </div>
        </Link>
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
          href="/premium-stories"
          className="group rounded-xl border border-border/60 bg-card p-5 transition-colors hover:border-amber-500/40"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500 to-rose-600">
            <Gem className="h-5 w-5 text-white" />
          </span>
          <p className="mt-3 font-semibold">Premium shelf</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            The strongest stories, on sale at 500 FCFA. Writers get a cut of every sale.
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-amber-500">
            See what&apos;s on sale
            <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
        <Link
          href="/markets"
          className="group rounded-xl border border-border/60 bg-card p-5 transition-colors hover:border-amber-500/40"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600">
            <TrendingUp className="h-5 w-5 text-white" />
          </span>
          <p className="mt-3 font-semibold">Market prices</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Cocoa, coffee, palm oil — today&apos;s world prices, converted to FCFA for you.
          </p>
          <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-amber-500">
            Open the feeds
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

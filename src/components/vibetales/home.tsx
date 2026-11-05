"use client";

// ============================================================
// VibeTales 2050 home — the front page of the story nexus.
// Cinematic hero transmission, neon genre grid, ranked story
// rail, live drama banner. Same data, same behaviour — a whole
// new century of look.
// ============================================================
import Link from "next/link";
import { useVibe, allUnlocked } from "@/lib/store";
import { dramaSeries, aiSeries, totalMinutes, allJokes } from "@/content";
import { GENRES, genresFor } from "@/lib/genres";
import { SponsoredLink } from "./monetize";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SectionHead } from "./fx";
import { cn } from "@/lib/utils";
import {
  Clock, Flame, Sparkles, Laugh, ChevronRight, ChevronUp, Lock, Users, PenLine,
  Clapperboard, Gem, TrendingUp, Play, Heart, Search, Zap, GraduationCap,
  Feather, LibraryBig, Wand2, BookOpenText, Radio,
} from "lucide-react";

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

/** Neon glow classes per genre — keeps every genre its own colour. */
const genreGlow: Record<string, { chip: string; shadow: string; fog: string }> = {
  Romance: { chip: "bg-rose-500/15 text-rose-300", shadow: "shadow-[0_0_24px_-6px_oklch(0.7_0.2_15/0.7)]", fog: "bg-rose-500/10" },
  Mystery: { chip: "bg-violet-500/15 text-violet-300", shadow: "shadow-[0_0_24px_-6px_oklch(0.62_0.25_295/0.7)]", fog: "bg-violet-500/10" },
  Thriller: { chip: "bg-red-500/15 text-red-300", shadow: "shadow-[0_0_24px_-6px_oklch(0.63_0.24_25/0.7)]", fog: "bg-red-500/10" },
  Family: { chip: "bg-amber-500/15 text-amber-300", shadow: "shadow-[0_0_24px_-6px_oklch(0.8_0.16_85/0.7)]", fog: "bg-amber-500/10" },
  Campus: { chip: "bg-sky-500/15 text-sky-300", shadow: "shadow-[0_0_24px_-6px_oklch(0.68_0.16_240/0.7)]", fog: "bg-sky-500/10" },
  Shorts: { chip: "bg-emerald-500/15 text-emerald-300", shadow: "shadow-[0_0_24px_-6px_oklch(0.7_0.17_162/0.7)]", fog: "bg-emerald-500/10" },
  Fantasy: { chip: "bg-fuchsia-500/15 text-fuchsia-300", shadow: "shadow-[0_0_24px_-6px_oklch(0.66_0.28_328/0.7)]", fog: "bg-fuchsia-500/10" },
  Mature: { chip: "bg-red-500/15 text-red-300", shadow: "shadow-[0_0_24px_-6px_oklch(0.63_0.24_25/0.7)]", fog: "bg-red-500/10" },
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
  const h = size === "lg" ? "h-40" : "h-32";
  return (
    <div
      className={`sheen relative flex ${h} items-center justify-center overflow-hidden rounded-t-2xl bg-gradient-to-br ${gradient}`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_18%,oklch(1_0_0/0.16),transparent_55%)]" />
      {/* scan lines for the 2050 broadcast feel */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, oklch(1 0 0 / 5%) 0 1px, transparent 1px 4px)",
        }}
      />
      <Icon className="relative h-10 w-10 text-white/85 drop-shadow-[0_0_12px_oklch(1_0_0/0.45)]" />
    </div>
  );
}

/** One icon chip in the top quick-jump row. */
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
    accent
      ? "border border-violet-500/40 bg-violet-500/[0.09]"
      : "glass",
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

  const hot = dramaSeries[0];

  const allStories = [...dramaSeries, ...aiSeries];
  const totalEpisodes = allStories.reduce((n, s) => n + s.episodes.length, 0);
  const totalMinutesAll = allStories.reduce((n, s) => n + totalMinutes(s), 0);

  return (
    <div className="space-y-10">
      {/* ============ HERO TRANSMISSION ============ */}
      <section className="neon-frame group relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="grid-overlay pointer-events-none absolute inset-0 opacity-70" />
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,oklch(0.62_0.26_318/0.4),transparent_65%)] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-10 h-56 w-56 rounded-full bg-[radial-gradient(circle,oklch(0.7_0.14_215/0.28),transparent_65%)] blur-3xl" />

        <div className="relative grid items-center gap-6 sm:grid-cols-[1fr_auto]">
          <div>
            <Badge className="mb-4 gap-1.5 border border-cyan-400/40 bg-cyan-400/10 text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-300 hover:bg-cyan-400/10">
              <span className="live-dot" /> Tonight&apos;s binge
            </Badge>
            <h1 className="font-display text-3xl font-bold leading-[1.05] tracking-tight sm:text-4xl lg:text-5xl">
              {hot.title}
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
              {hot.tagline}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Button
                onClick={() => navigate({ name: "series", id: hot.id })}
                className="btn-neon h-11 rounded-full px-6 font-display text-sm font-bold tracking-wide transition-all"
              >
                <Play className="mr-1.5 h-4 w-4" /> Start Episode 1
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
              <div className="glass flex items-center gap-2 rounded-full px-3.5 py-2 text-xs text-muted-foreground">
                <Clock className="h-3.5 w-3.5 text-cyan-300" />
                {totalMinutes(hot)} min · {hot.episodes.length} episodes
              </div>
            </div>
          </div>

          {/* floating cover */}
          <button
            onClick={() => navigate({ name: "series", id: hot.id })}
            className="animate-float-y relative hidden sm:block"
            aria-label={`Open ${hot.title}`}
          >
            <div className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-violet-600/40 via-fuchsia-500/25 to-cyan-400/40 blur-2xl" />
            <div className="neon-frame relative w-44 overflow-hidden rounded-2xl">
              <div className={`relative flex h-52 items-center justify-center bg-gradient-to-br ${hot.gradient}`}>
                <div className="grid-overlay absolute inset-0 opacity-50" />
                <Flame className="h-16 w-16 text-white/90 drop-shadow-[0_0_18px_oklch(1_0_0/0.5)]" />
              </div>
              <div className="flex items-center justify-between bg-[oklch(0.14_0.03_292/85%)] px-3 py-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-300">
                  Featured
                </span>
                <Play className="h-3.5 w-3.5 text-violet-300" />
              </div>
            </div>
          </button>
        </div>

        {/* nexus stats strip */}
        <div className="relative mt-6 grid grid-cols-3 gap-2 border-t border-white/[0.07] pt-5 sm:max-w-md">
          <div>
            <p className="font-display text-xl font-bold text-violet-300 [text-shadow:0_0_16px_oklch(0.67_0.23_310/0.6)]">
              {allStories.length}
            </p>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Series</p>
          </div>
          <div>
            <p className="font-display text-xl font-bold text-fuchsia-300 [text-shadow:0_0_16px_oklch(0.72_0.19_328/0.6)]">
              {totalEpisodes}
            </p>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Episodes</p>
          </div>
          <div>
            <p className="font-display text-xl font-bold text-cyan-300 [text-shadow:0_0_16px_oklch(0.79_0.13_215/0.6)]">
              {Math.round(totalMinutesAll / 60)}h+
            </p>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Of drama</p>
          </div>
        </div>
      </section>

      {/* ============ QUICK JUMP ============ */}
      <nav aria-label="Quick jump" className="grid grid-cols-4 gap-2.5 sm:gap-3">
        <QuickIcon onClick={() => navigate({ name: "list", category: "ALL" })} icon={<BookOpenText className="h-5 w-5" />} label="Stories" />
        <QuickIcon href="/series" accent icon={<Clapperboard className="h-5 w-5" />} label="Watch" />
        <QuickIcon onClick={() => navigate({ name: "library" })} icon={<LibraryBig className="h-5 w-5" />} label={library.length > 0 ? `Library · ${library.length}` : "Library"} />
        <QuickIcon href="/community" icon={<Users className="h-5 w-5" />} label="Community" />
      </nav>

      {/* ============ CONTINUE READING ============ */}
      {continueSeries && continueEp > 0 && (
        <section>
          <SectionHead eyebrow="Resume transmission" title="Continue reading" />
          <button
            onClick={() => navigate({ name: "reader", id: continueSeries.id, ep: continueEp })}
            className="glass card-neon flex w-full items-center gap-4 rounded-2xl p-4 text-left"
          >
            <div className="w-24 shrink-0 overflow-hidden rounded-xl">
              <SeriesCover gradient={continueSeries.gradient} icon={continueSeries.icon} />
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

      {/* ============ FEATURED RAIL ============ */}
      <section>
        <SectionHead
          eyebrow="Trending across the galaxy"
          title="Featured stories"
          action="See all"
          onAction={() => navigate({ name: "list", category: "ALL" })}
        />
        <div className="rail sm:grid sm:grid-cols-2 lg:grid-cols-3 sm:gap-4 sm:overflow-visible">
          {dramaSeries.map((s, i) => (
            <button
              key={s.id}
              onClick={() => navigate({ name: "series", id: s.id })}
              className="glass card-neon group overflow-hidden rounded-2xl text-left"
            >
              <div className="relative">
                <SeriesCover gradient={s.gradient} icon={s.icon} />
                <span className="absolute left-3 top-3 font-display text-3xl font-bold text-white/25 [text-shadow:0_0_12px_oklch(1_0_0/0.25)]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {s.episodes.some((e) => e.premium) && (
                  <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full border border-amber-400/40 bg-black/40 px-2 py-0.5 text-[10px] font-bold text-amber-300 backdrop-blur">
                    <Lock className="h-3 w-3" /> PREMIUM
                  </span>
                )}
              </div>
              <div className="space-y-1.5 p-4">
                <p className="truncate font-display font-bold">{s.title}</p>
                <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{s.tagline}</p>
                <div className="flex items-center gap-2 pt-1 text-[11px] text-muted-foreground">
                  <Clock className="h-3 w-3 text-cyan-300/80" /> {totalMinutes(s)} min
                  {allUnlocked(unlocked, serverUnlocked, s.id) && (
                    <Badge variant="outline" className="h-5 border-amber-400/40 px-1.5 text-[10px] text-amber-300">
                      Unlocked
                    </Badge>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* ============ GENRE GRID ============ */}
      <section>
        <SectionHead eyebrow="Choose your world" title="Browse by genre" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {GENRES.map((g) => {
            const Icon = genreIcons[g.icon];
            const count = allStories.filter((s) => genresFor(s.id).includes(g.name)).length;
            const glow = genreGlow[g.name] ?? { chip: "bg-white/[0.06] text-violet-300", shadow: "", fog: "bg-white/[0.05]" };
            return (
              <button
                key={g.name}
                onClick={() => navigate({ name: "list", category: "ALL", genre: g.name })}
                className="glass card-neon group relative overflow-hidden rounded-2xl p-4 text-left"
              >
                <div
                  className={`pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full blur-2xl ${glow.fog}`}
                />
                <div className="relative">
                  <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${glow.chip} ${glow.shadow} transition-transform group-hover:scale-110`}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <p className="mt-3 font-display font-bold">{g.name}</p>
                  <p className="text-[11px] leading-snug text-muted-foreground">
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

      {/* ============ DRAMA / MOVIE FEED BANNER ============ */}
      <section>
        <SectionHead eyebrow="Watch · Swipe · Repeat" title="Drama Series" />
        <Link
          href="/series"
          className="neon-frame group relative block overflow-hidden rounded-3xl p-6 transition-shadow hover:shadow-[0_0_50px_-12px_oklch(0.67_0.26_315/0.5)] sm:p-8"
        >
          <div className="grid-overlay pointer-events-none absolute inset-0 opacity-60" />
          <div className="pointer-events-none absolute -right-10 -top-14 flex h-44 w-44 items-center justify-center rounded-full bg-gradient-to-br from-violet-500/25 to-cyan-400/25 blur-3xl" />
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-fuchsia-400/40 bg-fuchsia-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-fuchsia-300">
              <span className="live-dot" style={{ background: "#e879f9", boxShadow: "0 0 10px 2px oklch(0.72 0.19 328 / 0.8)" }} />
              Now streaming
            </span>
            <p className="mt-4 max-w-xl font-display text-2xl font-bold leading-snug sm:text-3xl">
              Movies you can&apos;t stop watching
            </p>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
              Binge drama series one swipe at a time. Finish an episode and the next one plays
              itself. The feed learns what grips you and keeps it coming.
            </p>
            <span className="btn-neon mt-5 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold tracking-wide transition-all">
              <Play className="h-4 w-4" />
              Start watching
              <ChevronUp className="h-4 w-4 animate-bounce" />
            </span>
          </div>
        </Link>
      </section>

      {/* ============ FRESH JOKES ============ */}
      <section>
        <SectionHead
          eyebrow="Signal boost · comedy channel"
          title="Fresh jokes"
          action="See all"
          onAction={() => navigate({ name: "jokes" })}
        />
        <div className="grid gap-3 md:grid-cols-3">
          {allJokes.slice(0, 3).map((j) => (
            <div key={j.id} className="glass card-neon relative rounded-2xl p-4 pl-5">
              <span className="absolute inset-y-4 left-0 w-[3px] rounded-full bg-gradient-to-b from-violet-500 via-fuchsia-500 to-cyan-400" />
              <p className="text-sm leading-relaxed">{j.setup}</p>
              <p className="mt-2 text-sm font-semibold text-cyan-300">{j.punchline}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ============ PORTALS ============ */}
      <section>
        <SectionHead eyebrow="Explore the nexus" title="More worlds to enter" />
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
        </div>
      </section>

      <SponsoredLink />
    </div>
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
    <Link href={href} className="glass card-neon group rounded-2xl p-5">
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

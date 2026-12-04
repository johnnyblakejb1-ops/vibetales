"use client";

// ============================================================
// VibeTales NEXUS shell v3 — the broadcast console.
// · Command bar: wordmark + REAL desktop navigation + actions
//   (the old header had no nav links on desktop at all).
// · Live Signal Strip: one slim wire with real platform counts
//   and a rotating broadcast line — replaces the old banner.
// · The dock: a glass island with a sliding active pill,
//   magnifying on hover, docked bottom-centre on every screen.
// ============================================================
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useVibe, type View } from "@/lib/store";
import { site } from "@/config/site";
import { series, allJokes, totalMinutes } from "@/content";
import {
  Gem,
  Home,
  Laugh,
  BookOpenText,
  PenLine,
  Clapperboard,
  Film,
  LibraryBig,
  MonitorPlay,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { VibeWordmark } from "./mark";
import { AuthButton } from "./auth";
import { LiveSignalStrip } from "./ticker";

/* ---------- desktop navigation model ---------- */
const NAV = [
  { key: "home", label: "Home", view: { name: "home" } as View },
  { key: "stories", label: "Stories", view: { name: "list", category: "ALL" } as View },
  { key: "tales", label: "Tales", href: "/tales" },
  { key: "library", label: "Library", view: { name: "library" } as View },
  { key: "drama", label: "Drama", href: "/series" },
  { key: "shorts", label: "Shorts", href: "/shorts" },
  { key: "feed", label: "Feed", href: "/feed" },
  { key: "movies", label: "Movies", href: "/movies" },
  { key: "community", label: "Community", href: "/community" },
  { key: "jokes", label: "Jokes", view: { name: "jokes" } as View },
  { key: "markets", label: "Markets", href: "/markets" },
] as const;

type NavKey = (typeof NAV)[number]["key"];

export function AppHeader() {
  const navigate = useVibe((s) => s.navigate);
  const view = useVibe((s) => s.view);
  const pathname = usePathname();

  function isActive(it: (typeof NAV)[number]): boolean {
    if ("href" in it && it.href) {
      return (pathname ?? "/").startsWith(it.href);
    }
    if (pathname && pathname !== "/") return false;
    if (!("view" in it) || it.view.name !== view.name) return false;
    if (view.name === "list") return true; // any list/series/reader state counts as Stories
    return true;
  }

  return (
    <div className="sticky top-0 z-40">
      <header className="border-b border-white/[0.07] bg-background/60 backdrop-blur-2xl">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-violet-500/60 to-transparent" />
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4">
          <button
            onClick={() => navigate({ name: "home" })}
            className="shrink-0 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="VibeTales home"
          >
            <VibeWordmark />
          </button>

          {/* real navigation — desktop */}
          <nav aria-label="Primary" className="hidden min-w-0 flex-1 items-center gap-1 lg:flex">
            {NAV.map((it) => {
              const active = isActive(it);
              const cls = cn(
                "relative rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
              );
              const inner = (
                <>
                  {active && (
                    <motion.span
                      layoutId="vt-nav-pill"
                      transition={{ type: "spring", stiffness: 520, damping: 40 }}
                      className="absolute inset-0 rounded-full border border-violet-400/30 bg-violet-500/[0.14] shadow-[0_0_18px_-6px_oklch(0.67_0.26_315/0.8)]"
                    />
                  )}
                  <span className="relative z-10">{it.label}</span>
                </>
              );
              if ("href" in it && it.href) {
                return (
                  <Link key={it.key} href={it.href} className={cls} aria-current={active ? "page" : undefined}>
                    {inner}
                  </Link>
                );
              }
              return (
                <button key={it.key} onClick={() => navigate(it.view)} className={cls} aria-current={active ? "page" : undefined}>
                  {inner}
                </button>
              );
            })}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-2">
            <AuthButton />
            <Link
              href="/write"
              className="flex h-9 items-center gap-1.5 rounded-full border border-violet-500/40 bg-violet-500/10 px-3 text-sm font-semibold text-violet-300 transition-all hover:border-violet-400/70 hover:bg-violet-500/20 hover:shadow-[0_0_18px_-6px_oklch(0.67_0.23_310/0.7)]"
            >
              <PenLine className="h-4 w-4" />
              <span className="hidden sm:inline">Write</span>
            </Link>
            <button
              onClick={() => navigate({ name: "unlock" })}
              className="btn-gold flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-bold transition-all"
              aria-label="Premium unlocks"
            >
              <Gem className="h-4 w-4" />
              <span className="hidden sm:inline">Premium</span>
            </button>
          </div>
        </div>
      </header>
      <LiveSignalStrip />
    </div>
  );
}

// ============================================================
// The floating dock — a single glass island with a sliding
// gradient pill (framer-motion layoutId) that glides between
// the active destination. Phone AND desktop, bottom-centred.
// ============================================================
const DOCK_ITEMS = [
  { key: "home", label: "Home", icon: Home },
  { key: "stories", label: "Stories", icon: BookOpenText },
  { key: "library", label: "Library", icon: LibraryBig },
  { key: "drama", label: "Drama", icon: Clapperboard },
  { key: "shorts", label: "Shorts", icon: MonitorPlay },
  { key: "feed", label: "Feed", icon: Zap },
  { key: "movies", label: "Movies", icon: Film },
  { key: "genie", label: "Genie", icon: Sparkles },
  { key: "jokes", label: "Jokes", icon: Laugh },
  { key: "community", label: "Community", icon: Users },
  { key: "write", label: "Write", icon: PenLine },
] as const;

type DockKey = (typeof DOCK_ITEMS)[number]["key"];

const DOCK_TARGETS: Record<DockKey, { href?: string; view?: View }> = {
  home: { view: { name: "home" } },
  stories: { view: { name: "list", category: "ALL" } },
  library: { view: { name: "library" } },
  drama: { href: "/series" },
  shorts: { href: "/shorts" },
  feed: { href: "/feed" },
  movies: { href: "/movies" },
  genie: { href: "/genie" },
  jokes: { view: { name: "jokes" } },
  community: { href: "/community" },
  write: { href: "/write" },
};

export function BottomNav() {
  const view = useVibe((s) => s.view);
  const navigate = useVibe((s) => s.navigate);
  const pathname = usePathname();

  function isActive(key: DockKey): boolean {
    if (pathname && pathname !== "/") {
      if (key === "home") return pathname === "/";
      if (key === "drama") return pathname.startsWith("/series");
      if (key === "shorts") return pathname.startsWith("/shorts");
      if (key === "feed") return pathname.startsWith("/feed");
      if (key === "movies") return pathname.startsWith("/movies");
      if (key === "genie") return pathname.startsWith("/genie");
      if (key === "write") return pathname.startsWith("/write");
      if (key === "community") return pathname.startsWith("/community");
      if (key === "library") return false;
      return false;
    }
    switch (key) {
      case "home":
        return view.name === "home";
      case "stories":
        return (
          view.name === "list" ||
          view.name === "series" ||
          view.name === "reader" ||
          view.name === "unlock"
        );
      case "library":
        return view.name === "library";
      case "jokes":
        return view.name === "jokes";
      default:
        return false;
    }
  }

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-3"
      style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 12px)" }}
    >
      <nav
        className="pointer-events-auto relative flex max-w-[calc(100vw-24px)] items-center gap-0.5 overflow-x-auto rounded-full border border-white/[0.11] bg-[oklch(0.13_0.03_292/74%)] p-1.5 shadow-[0_18px_50px_-12px_oklch(0.4_0.2_315/0.5)] backdrop-blur-2xl [scrollbar-width:none] sm:gap-1 [&::-webkit-scrollbar]:hidden"
        aria-label="Main navigation"
      >
        <span className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-violet-400/70 to-transparent" />
        {DOCK_ITEMS.map((it) => {
          const active = isActive(it.key);
          const Icon = it.icon;
          const t = DOCK_TARGETS[it.key];
          const cls = cn(
            "relative flex min-w-[48px] flex-col items-center justify-center gap-0.5 rounded-full px-2 py-1.5 text-[10px] font-semibold outline-none transition-transform focus-visible:ring-2 focus-visible:ring-ring sm:min-w-[62px] sm:px-3",
            active ? "scale-105 text-white" : "text-muted-foreground hover:bg-white/[0.06] hover:text-foreground",
          );
          const inner = (
            <>
              {active && (
                <motion.span
                  layoutId="vt-dock-pill"
                  transition={{ type: "spring", stiffness: 480, damping: 38 }}
                  className="absolute inset-0 rounded-full bg-gradient-to-br from-violet-600 via-fuchsia-600 to-cyan-500 shadow-[0_0_20px_-4px_oklch(0.67_0.26_315/0.9)]"
                />
              )}
              <Icon className="relative z-10 h-5 w-5" />
              <span className="relative z-10">{it.label}</span>
            </>
          );
          if (t.href) {
            return (
              <Link key={it.key} href={t.href} className={cls} aria-current={active ? "page" : undefined}>
                {inner}
              </Link>
            );
          }
          return (
            <button
              key={it.key}
              onClick={() => navigate(t.view!)}
              className={cls}
              aria-current={active ? "page" : undefined}
            >
              {inner}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export function AppFooter() {
  return (
    <footer className="relative mt-auto overflow-hidden border-t border-white/[0.07] bg-background/40">
      <div className="grid-overlay pointer-events-none absolute inset-0 opacity-60" />
      {/* giant ghost wordmark printed across the floor of the site */}
      <p
        aria-hidden
        className="type-ghost pointer-events-none absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap font-display text-[19vw] font-extrabold leading-none opacity-[0.35] md:text-[11rem]"
      >
        VIBETALES
      </p>
      <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-1.5 px-4 pb-40 pt-12 text-center text-xs text-muted-foreground md:pb-44">
        <p className="grad-text font-display text-sm font-bold">{site.tagline}</p>
        <p className="mt-1 max-w-md text-[11px] leading-relaxed opacity-70">
          Original fiction from every corner of the planet. All series, characters and jokes are
          written for {site.name}.
        </p>
        <div className="rule-neon mt-4 h-px w-40" />
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
          <Link href="/community" className="transition-colors hover:text-cyan-300">
            Community stories
          </Link>
          <span className="opacity-40">·</span>
          <Link href="/premium-stories" className="transition-colors hover:text-amber-300">
            Premium shelf
          </Link>
          <span className="opacity-40">·</span>
          <Link href="/tales" className="transition-colors hover:text-amber-300">
            Sweet tales
          </Link>
          <span className="opacity-40">·</span>
          <Link href="/library" className="transition-colors hover:text-cyan-300">
            Bibliothèque
          </Link>
          <span className="opacity-40">·</span>
          <Link href="/series" className="transition-colors hover:text-violet-300">
            Drama &amp; Shorts
          </Link>
          <span className="opacity-40">·</span>
          <Link href="/movies" className="transition-colors hover:text-cyan-300">
            Free movies
          </Link>
          <span className="opacity-40">·</span>
          <Link href="/write" className="transition-colors hover:text-fuchsia-300">
            Write for us
          </Link>
          <span className="opacity-40">·</span>
          <Link href="/markets" className="transition-colors hover:text-emerald-300">
            Market prices
          </Link>
        </div>
        <p className="mt-3 flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] opacity-50">
          <span className="live-dot" style={{ width: 5, height: 5 }} />
          VibeTales · The Aurora Broadcast · Global entertainment network
        </p>
        {/* build stamp — proof-of-deploy: every rebuild bumps BUILD below */}
        <p className="mt-1 font-mono text-[9px] tracking-[0.3em] opacity-50">
          Build 2050.17 - ALICE IN WONDERLAND
        </p>
      </div>
    </footer>
  );
}

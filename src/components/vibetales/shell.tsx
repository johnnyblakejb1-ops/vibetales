"use client";

// ============================================================
// VibeTales 2050 shell v2 — command header with the VibeMark,
// the floating morphing dock (one glass island, one sliding
// active pill) and the transmission footer.
// ============================================================
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useVibe, type View } from "@/lib/store";
import { site } from "@/config/site";
import {
  Gem,
  Home,
  Laugh,
  BookOpenText,
  PenLine,
  Clapperboard,
  LibraryBig,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { VibeWordmark } from "./mark";
import { AuthButton } from "./auth";
import { VibeTickerBar } from "./ticker";

export function AppHeader() {
  const navigate = useVibe((s) => s.navigate);

  return (
    <div className="sticky top-0 z-40">
      <header className="border-b border-white/[0.07] bg-background/55 backdrop-blur-2xl">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-violet-500/60 to-transparent" />
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <button
            onClick={() => navigate({ name: "home" })}
            className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="VibeTales home"
          >
            <VibeWordmark />
          </button>

          <div className="flex items-center gap-2">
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
      <VibeTickerBar />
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
        className="pointer-events-auto relative flex items-center gap-0.5 rounded-full border border-white/[0.11] bg-[oklch(0.13_0.03_292/74%)] p-1.5 shadow-[0_18px_50px_-12px_oklch(0.4_0.2_315/0.5)] backdrop-blur-2xl sm:gap-1"
        aria-label="Main navigation"
      >
        <span className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-violet-400/70 to-transparent" />
        {DOCK_ITEMS.map((it) => {
          const active = isActive(it.key);
          const Icon = it.icon;
          const t = DOCK_TARGETS[it.key];
          const cls = cn(
            "relative flex min-w-[48px] flex-col items-center justify-center gap-0.5 rounded-full px-2 py-1.5 text-[10px] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-w-[62px] sm:px-3",
            active ? "text-white" : "text-muted-foreground hover:bg-white/[0.06] hover:text-foreground",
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
          <Link href="/series" className="transition-colors hover:text-violet-300">
            Drama &amp; Movies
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
          VibeTales · The story nexus · Broadcasting since now
        </p>
        {/* build stamp — proof-of-deploy: every rebuild bumps BUILD below */}
        <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.3em] opacity-40">
          Build 2050.2 · AURORA · Nov 2026
        </p>
      </div>
    </footer>
  );
}

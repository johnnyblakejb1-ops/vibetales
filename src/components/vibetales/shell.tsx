"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useVibe, type View } from "@/lib/store";
import { site } from "@/config/site";
import {
  Flame,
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
import { AuthButton } from "./auth";
import { VibeTickerBar } from "./ticker";

export function AppHeader() {
  const view = useVibe((s) => s.view);
  const navigate = useVibe((s) => s.navigate);

  return (
    <div className="sticky top-0 z-40">
      <header className="border-b border-border/60 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <button
            onClick={() => navigate({ name: "home" })}
            className="flex items-center gap-2 outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
            aria-label="VibeTales home"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500 to-rose-600">
              <Flame className="h-4.5 w-4.5 text-white" />
            </span>
            <span className="text-lg font-bold tracking-tight">
              Vibe<span className="text-amber-500">Tales</span>
            </span>
          </button>

          {/* The old link row used to sit here — now a colourful welcome
              message passes through underneath the header instead. All
              the navigation lives in the floating dock at the bottom. */}

          <div className="flex items-center gap-2">
            <AuthButton />
            <Link
              href="/write"
              className="flex h-9 items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/10 px-3 text-sm font-semibold text-amber-500 transition-colors hover:bg-amber-500/20"
            >
              <PenLine className="h-4 w-4" />
              <span className="hidden sm:inline">Write</span>
            </Link>
            <button
              onClick={() => navigate({ name: "unlock" })}
              className="flex h-9 items-center gap-1.5 rounded-full bg-amber-500 px-3 text-sm font-semibold text-black transition-colors hover:bg-amber-400"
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
// The floating dock — a beautiful rounded banner that floats at
// the bottom of every screen (phone AND desktop), like the docks
// on the slickest entertainment apps. Home, Stories, Library,
// Drama, Jokes, Community and Write — one tap away, always.
// ============================================================
export function BottomNav() {
  const view = useVibe((s) => s.view);
  const navigate = useVibe((s) => s.navigate);
  const pathname = usePathname();

  const items = [
    { key: "home", label: "Home", icon: Home },
    { key: "stories", label: "Stories", icon: BookOpenText },
    { key: "library", label: "Library", icon: LibraryBig },
    { key: "drama", label: "Drama", icon: Clapperboard },
    { key: "jokes", label: "Jokes", icon: Laugh },
    { key: "community", label: "Community", icon: Users },
    { key: "write", label: "Write", icon: PenLine },
  ] as const;

  type Key = (typeof items)[number]["key"];

  const targets: Record<
    Key,
    { href?: string; view?: View }
  > = {
    home: { view: { name: "home" } },
    stories: { view: { name: "list", category: "ALL" } },
    library: { view: { name: "library" } },
    drama: { href: "/series" },
    jokes: { view: { name: "jokes" } },
    community: { href: "/community" },
    write: { href: "/write" },
  };

  function isActive(key: Key): boolean {
    if (pathname && pathname !== "/") {
      if (key === "home") return pathname === "/";
      if (key === "drama") return pathname.startsWith("/series");
      if (key === "write") return pathname.startsWith("/write");
      if (key === "community") return pathname.startsWith("/community");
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
        className="pointer-events-auto flex items-center gap-0.5 rounded-full border border-border/60 bg-background/80 p-1.5 shadow-2xl shadow-black/40 backdrop-blur-xl sm:gap-1"
        aria-label="Main navigation"
      >
        {items.map((it) => {
          const active = isActive(it.key);
          const Icon = it.icon;
          const t = targets[it.key];
          const cls = cn(
            "flex min-w-[48px] flex-col items-center justify-center gap-0.5 rounded-full px-2 py-1.5 text-[10px] font-semibold transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-w-[62px] sm:px-3",
            active
              ? "bg-gradient-to-br from-amber-500 to-rose-600 text-white shadow-lg shadow-amber-500/25"
              : "text-muted-foreground hover:text-foreground hover:bg-accent",
          );
          const inner = (
            <>
              <Icon className="h-5 w-5" />
              {it.label}
            </>
          );
          if (t.href) {
            return (
              <Link
                key={it.key}
                href={t.href}
                className={cls}
                aria-current={active ? "page" : undefined}
              >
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
    <footer className="mt-auto border-t border-border/60 bg-background">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-1 px-4 pb-28 pt-6 text-center text-xs text-muted-foreground md:pb-32">
        <p className="font-semibold text-foreground/80">{site.name}</p>
        <p>{site.tagline}</p>
        <p className="mt-1 text-[11px] opacity-70">
          Original fiction. All series, characters and jokes are written for {site.name}.
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
          <Link href="/community" className="underline-offset-2 hover:text-foreground hover:underline">
            Community stories
          </Link>
          <span className="opacity-40">·</span>
          <Link href="/premium-stories" className="underline-offset-2 hover:text-foreground hover:underline">
            Premium shelf
          </Link>
          <span className="opacity-40">·</span>
          <Link href="/series" className="underline-offset-2 hover:text-foreground hover:underline">
            Drama &amp; Movies
          </Link>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/write" className="underline-offset-2 hover:text-foreground hover:underline">
            Write for us
          </Link>
          <span className="opacity-40">·</span>
          <Link href="/markets" className="underline-offset-2 hover:text-foreground hover:underline">
            Market prices
          </Link>
        </div>
      </div>
    </footer>
  );
}

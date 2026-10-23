"use client";

import Link from "next/link";
import { useVibe } from "@/lib/store";
import { site } from "@/config/site";
import { Flame, Gem, Home, Laugh, BookOpenText, PenLine, Clapperboard, Tv } from "lucide-react";
import { cn } from "@/lib/utils";
import { AuthButton } from "./auth";

export function AppHeader() {
  const view = useVibe((s) => s.view);
  const navigate = useVibe((s) => s.navigate);

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-md">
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

        {/* desktop nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          <NavItem
            active={view.name === "home" || view.name === "series" || view.name === "reader" || view.name === "list"}
            onClick={() => navigate({ name: "home" })}
            icon={<BookOpenText className="h-4 w-4" />}
            label="Stories"
          />
          <NavItem
            active={view.name === "jokes"}
            onClick={() => navigate({ name: "jokes" })}
            icon={<Laugh className="h-4 w-4" />}
            label="Jokes"
          />
          <Link
            href="/series"
            className="flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Clapperboard className="h-4 w-4" />
            Series
          </Link>
          <Link
            href="/community"
            className="flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            Community
          </Link>
          <NavItem
            active={view.name === "unlock"}
            onClick={() => navigate({ name: "unlock" })}
            icon={<Gem className="h-4 w-4" />}
            label="Unlock"
          />
        </nav>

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
  );
}

function NavItem({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active
          ? "bg-amber-500/15 text-amber-500"
          : "text-muted-foreground hover:text-foreground hover:bg-accent",
      )}
      aria-current={active ? "page" : undefined}
    >
      {icon}
      {label}
    </button>
  );
}

export function BottomNav() {
  const view = useVibe((s) => s.view);
  const navigate = useVibe((s) => s.navigate);

  const items = [
    { name: "home" as const, label: "Home", icon: Home },
    { name: "series" as const, label: "Series", icon: Tv },
    { name: "jokes" as const, label: "Jokes", icon: Laugh },
    { name: "write" as const, label: "Write", icon: PenLine },
    { name: "unlock" as const, label: "Premium", icon: Gem },
  ];

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border/60 bg-background/95 backdrop-blur-md md:hidden"
      aria-label="Bottom"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="grid grid-cols-5">
        {items.map((it) => {
          const active =
            (it.name === "home" && (view.name === "home" || view.name === "reader")) ||
            (it.name === "series" && (view.name === "list" || view.name === "series")) ||
            view.name === it.name;
          const Icon = it.icon;
          if (it.name === "write" || it.name === "series") {
            return (
              <Link
                key={it.name}
                href={it.name === "write" ? "/write" : "/series"}
                className="flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium text-muted-foreground outline-none focus-visible:bg-accent"
              >
                <Icon className="h-5 w-5" />
                {it.label}
              </Link>
            );
          }
          return (
            <button
              key={it.name}
              onClick={() => navigate({ name: it.name })}
              className={cn(
                "flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium outline-none focus-visible:bg-accent",
                active ? "text-amber-500" : "text-muted-foreground",
              )}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="h-5 w-5" />
              {it.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function AppFooter() {
  return (
    <footer className="mt-auto border-t border-border/60 bg-background">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-1 px-4 pb-24 pt-6 text-center text-xs text-muted-foreground md:pb-6">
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
            Drama Series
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

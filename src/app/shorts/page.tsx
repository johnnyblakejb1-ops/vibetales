// ============================================================
// /shorts — Short Dramas: browse & search the full catalog.
// ============================================================
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Youtube } from "lucide-react";
import { ShortsBrowse } from "@/components/vibetales/shorts-browse";
import { BottomNav } from "@/components/vibetales/shell";

export const metadata: Metadata = {
  title: "Short Dramas — Watch | VibeTales",
  description:
    "Thousands of bite-sized short dramas — billionaire, mafia, revenge, werewolf and more. Every episode free, no sign-up. Only on VibeTales.",
};

export default function ShortsPage() {
  return (
    <main className="min-h-dvh bg-background">
      <div className="mx-auto w-full max-w-6xl px-4 pb-28 pt-8">
        <Link
          href="/episodes"
          className="group mb-6 flex items-center gap-4 rounded-2xl border border-violet-500/30 bg-gradient-to-r from-violet-600/15 via-fuchsia-500/10 to-transparent p-4 transition-all hover:border-violet-400/60"
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-violet-600/20 text-violet-300">
            <Youtube className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold text-foreground">
              Brand-new drops — full episodes, straight from the studios
            </span>
            <span className="block text-xs text-muted-foreground">
              DramaBox, ReelShort, ShortMax, GoodShort &amp; AI originals — official releases, playing right here. No ads, no exit.
            </span>
          </span>
          <ChevronRight className="h-4 w-4 shrink-0 text-violet-300 transition-transform group-hover:translate-x-0.5" />
        </Link>
        <ShortsBrowse />
      </div>
      <BottomNav />
    </main>
  );
}

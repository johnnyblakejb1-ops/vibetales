// ============================================================
// /series — DRAMA SERIES, rebuilt TikTok-style: the old-school
// witchcraft classics play automatically, full-screen. Swipe up
// and the next one starts — a marathon feed that never ends.
// The complete multi-episode shows that lived here moved to the
// Movies page ("Drama Series — complete shows").
// ============================================================
import type { Metadata } from "next";
import Link from "next/link";
import { Layers } from "lucide-react";
import { classics as allClassics, witchyClassics } from "@/lib/classics";
import { WitchFeed } from "@/components/vibetales/witch-feed";

export const metadata: Metadata = {
  title: "Drama Series — Auto-Playing Witchcraft Vault | VibeTales",
  description:
    "The old-school Nigerian witchcraft movies play automatically, one swipe at a time — TikTok-style. Liberty Films horror, magic epics, vampire classics and the whole old vault. Free, no sign-up.",
  openGraph: {
    title: "VibeTales Drama Series — the witchcraft vault, auto-plays",
    description:
      "Old-school Nigerian witchcraft classics, playing automatically. Swipe up for the next one. Free.",
    siteName: "VibeTales",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function SeriesPage() {
  return (
    <main className="min-h-dvh bg-background">
      <WitchFeed witchy={witchyClassics} all={allClassics} />

      {/* find the full shows — they moved to Movies */}
      <Link
        href="/movies#shows"
        className="pointer-events-none fixed bottom-24 left-1/2 z-40 hidden -translate-x-1/2 items-center gap-2 rounded-full border border-violet-400/40 bg-violet-500/15 px-4 py-2 text-[11px] font-bold text-violet-200 backdrop-blur transition-colors hover:bg-violet-500/30 sm:pointer-events-auto sm:flex"
      >
        <Layers className="h-3.5 w-3.5" />
        Complete shows moved to Movies
      </Link>

      {/* SEO/static content for the no-JS story of the page */}
      <div className="sr-only">
        <h1>Drama Series — the auto-playing witchcraft vault</h1>
        <p>
          The classic Nigerian witchcraft movies people grew up on, playing automatically
          TikTok-style: Liberty Films horror, vampire classics, magic epics, Kanayo O Kanayo
          ritual classics, Last Burial and 30 Minutes From Hell, Isakaba and more. Swipe up
          and the next movie starts. All from official channels, played in-app.
        </p>
      </div>
    </main>
  );
}

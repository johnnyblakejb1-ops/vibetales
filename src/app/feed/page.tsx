// ============================================================
// /feed — the TikTok-style binge rail for Short Dramas.
// Vertical snap scrolling, auto-advancing episodes, and the taste
// algorithm quietly learning from every swipe and every second
// watched. Immersive by design: no chrome, no dock, just stories.
// ============================================================
import type { Metadata } from "next";
import { ShortsFeed } from "@/components/vibetales/shorts-feed";

export const metadata: Metadata = {
  title: "For You — Binge Feed | VibeTales",
  description:
    "Swipe through thousands of short drama episodes like a feed. The more you watch, the better VibeTales knows what to serve next.",
};

export default function FeedPage() {
  return (
    <main className="h-[100dvh] overflow-hidden bg-black">
      <ShortsFeed />
    </main>
  );
}

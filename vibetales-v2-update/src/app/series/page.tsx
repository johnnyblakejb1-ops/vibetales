// ============================================================
// /series — Drama Series: the full-screen movie feed.
// Immersive, no header chrome. Swipe up to binge. The bottom
// navigation stays so readers can jump anywhere, anytime.
// ============================================================
import type { Metadata } from "next";
import { MovieFeed } from "@/components/vibetales/movie-feed";
import { BottomNav } from "@/components/vibetales/shell";

export const metadata: Metadata = {
  title: "Drama Series — Watch | VibeTales",
  description:
    "Binge VibeTales drama series. Finish one episode and the next one comes to you — the feed learns what grips you.",
};

export default function SeriesPage() {
  return (
    <main className="h-[100dvh] overflow-hidden bg-black">
      <MovieFeed />
      <BottomNav />
    </main>
  );
}

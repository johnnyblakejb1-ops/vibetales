// ============================================================
// /series — Drama Series: the full-screen movie feed.
// Immersive, no header/footer chrome. Swipe up to binge.
// ============================================================
import type { Metadata } from "next";
import { MovieFeed } from "@/components/vibetales/movie-feed";

export const metadata: Metadata = {
  title: "Drama Series — Watch | VibeTales",
  description:
    "Binge VibeTales drama series. Finish one episode and the next one comes to you — the feed learns what grips you.",
};

export default function SeriesPage() {
  return (
    <main className="h-[100dvh] overflow-hidden bg-black">
      <MovieFeed />
    </main>
  );
}

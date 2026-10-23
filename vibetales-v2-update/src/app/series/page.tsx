// ============================================================
// /series — the TikTok-style swipe feed for drama episodes.
// Full-screen, immersive, no header/footer chrome.
// ============================================================
import type { Metadata } from "next";
import { SeriesFeed } from "@/components/vibetales/series-feed";

export const metadata: Metadata = {
  title: "Drama Series — Swipe | VibeTales",
  description:
    "Swipe through gripping VibeTales drama episodes, TikTok-style. Finish one and the next comes to you.",
};

export default function SeriesPage() {
  return (
    <main className="h-[100dvh] overflow-hidden bg-background">
      <SeriesFeed />
    </main>
  );
}

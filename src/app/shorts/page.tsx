// ============================================================
// /shorts — Short Dramas: browse & search the full catalog.
// ============================================================
import type { Metadata } from "next";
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
        <ShortsBrowse />
      </div>
      <BottomNav />
    </main>
  );
}

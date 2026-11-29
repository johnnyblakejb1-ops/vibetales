// ============================================================
// /movies — VibeTales Cinema: verified public-domain classics.
// ============================================================
import type { Metadata } from "next";
import { MoviesBrowse } from "@/components/vibetales/movies-browse";
import { BottomNav } from "@/components/vibetales/shell";

export const metadata: Metadata = {
  title: "Cinema — Free Full Movies | VibeTales",
  description:
    "Real movies and blockbusters, all free: classic horror, film noir, sci-fi, westerns and comedy — public-domain classics streamed full-length. No ads, no sign-up.",
  openGraph: {
    title: "VibeTales Cinema — free full movies",
    description: "Classic horror, noir, sci-fi, westerns & comedy. Full films, free forever.",
    siteName: "VibeTales",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function MoviesPage() {
  return (
    <main className="min-h-dvh bg-background">
      <div className="mx-auto w-full max-w-6xl px-4 pb-28 pt-8">
        <MoviesBrowse />
      </div>
      <BottomNav />
    </main>
  );
}

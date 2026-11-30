// ============================================================
// /movies/a/[id] — watch one licensed Hollywood/action full movie
// in-app. OG card carries the movie thumb so shares look like
// postcards.
// ============================================================
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ActionPlayer } from "@/components/vibetales/action-player";
import { BottomNav } from "@/components/vibetales/shell";
import { actionById, actionMovies } from "@/lib/action";

type Params = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return actionMovies.map((m) => ({ id: m.videoId }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const m = actionById(id);
  if (!m) {
    return {
      title: "Movies — Watch | VibeTales",
      description: "Full Hollywood action movies from licensed free-movie channels, free on VibeTales.",
    };
  }
  const description = `${m.title}${m.year ? ` (${m.year})` : ""} — licensed full ${m.genre.toLowerCase()} movie from ${m.studio}, playing free right here on VibeTales.`;
  return {
    title: `${m.title} — Free Full Movie | VibeTales`,
    description,
    openGraph: {
      title: `${m.title} — watch free on VibeTales`,
      description,
      url: `https://vibetales-vibe-tales.vercel.app/movies/a/${m.videoId}`,
      images: [{ url: m.thumb, width: 480, height: 360 }],
      siteName: "VibeTales",
      type: "video.other",
    },
    twitter: {
      card: "summary_large_image",
      title: `${m.title} — watch free on VibeTales`,
      description,
      images: [m.thumb],
    },
  };
}

export default async function ActionMoviePage({ params }: Params) {
  const { id } = await params;
  const movie = actionById(id);
  if (!movie) notFound();
  return (
    <main className="min-h-dvh bg-background">
      <ActionPlayer movie={movie} />
      <BottomNav />
    </main>
  );
}

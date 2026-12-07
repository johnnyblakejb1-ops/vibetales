// ============================================================
// /movies/fr/[id] — watch one French-dubbed movie in-app.
// Mirrors the Nollywood watch page; rails come from the French
// vault. OG card carries the movie thumb so shares look good.
// ============================================================
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NollywoodPlayer } from "@/components/vibetales/nollywood-player";
import { BottomNav } from "@/components/vibetales/shell";
import { frenchById, frenchMovies, moreFromChannelFr, otherChannelsFr } from "@/lib/french";

type Params = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return frenchMovies.map((m) => ({ id: m.videoId }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const m = frenchById(id);
  if (!m) {
    return {
      title: "Nollywood en français — Watch | VibeTales",
      description: "Full Nigerian movies dubbed in French, free on VibeTales.",
    };
  }
  const description = `${m.title} — film nigérian complet en français, from ${m.studio}'s official channel, playing free on VibeTales.`;
  return {
    title: `${m.title} — Film Complet en Français | VibeTales`,
    description,
    openGraph: {
      title: `${m.title} — film complet en français, free on VibeTales`,
      description,
      url: `https://vibetales-vibe-tales.vercel.app/movies/fr/${m.videoId}`,
      images: [{ url: m.thumb, width: 480, height: 360 }],
      siteName: "VibeTales",
      type: "video.other",
    },
    twitter: {
      card: "summary_large_image",
      title: `${m.title} — film complet en français, free on VibeTales`,
      description,
      images: [m.thumb],
    },
  };
}

export default async function FrenchMoviePage({ params }: Params) {
  const { id } = await params;
  const movie = frenchById(id);
  if (!movie) notFound();
  return (
    <main className="min-h-dvh bg-background">
      <NollywoodPlayer
        movie={movie}
        backHref="/movies/french"
        rails={[
          { title: `More from ${movie.studio}`, items: moreFromChannelFr(movie, 10) },
          { title: "Fresh from other French channels", items: otherChannelsFr(movie, 10) },
        ]}
      />
      <BottomNav />
    </main>
  );
}

// ============================================================
// /movies/cm/[id] — watch one Cameroonian movie in-app.
// Rails come from the Cameroon vault (237 studios).
// ============================================================
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NollywoodPlayer } from "@/components/vibetales/nollywood-player";
import { BottomNav } from "@/components/vibetales/shell";
import { cameroonById, cameroonMovies, moreFromChannelCm, otherChannelsCm } from "@/lib/cameroon";

type Params = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return cameroonMovies.map((m) => ({ id: m.videoId }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const m = cameroonById(id);
  if (!m) {
    return {
      title: "Cameroon Movies — Watch | VibeTales",
      description: "Full Cameroonian movies from the studios' own channels, free on VibeTales.",
    };
  }
  const description = `${m.title}${m.year ? ` (${m.year})` : ""} — full Cameroonian movie from ${m.studio}'s official channel, playing free on VibeTales.`;
  return {
    title: `${m.title} — Free Cameroonian Movie | VibeTales`,
    description,
    openGraph: {
      title: `${m.title} — watch free on VibeTales`,
      description,
      url: `https://vibetales-vibe-tales.vercel.app/movies/cm/${m.videoId}`,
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

export default async function CameroonMoviePage({ params }: Params) {
  const { id } = await params;
  const movie = cameroonById(id);
  if (!movie) notFound();
  return (
    <main className="min-h-dvh bg-background">
      <NollywoodPlayer
        movie={movie}
        backHref="/movies/cameroon"
        rails={[
          { title: `More from ${movie.studio}`, items: moreFromChannelCm(movie, 10) },
          { title: "Fresh from other 237 studios", items: otherChannelsCm(movie, 10) },
        ]}
      />
      <BottomNav />
    </main>
  );
}

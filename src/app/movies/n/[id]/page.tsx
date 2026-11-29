// ============================================================
// /movies/n/[id] — watch one Nollywood full movie in-app.
// OG card carries the movie thumb so shares look like postcards.
// ============================================================
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NollywoodPlayer } from "@/components/vibetales/nollywood-player";
import { BottomNav } from "@/components/vibetales/shell";
import { nollyById, nollywood } from "@/lib/nollywood";

type Params = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return nollywood.map((m) => ({ id: m.videoId }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const m = nollyById(id);
  if (!m) {
    return {
      title: "Nollywood — Watch | VibeTales",
      description: "Full Nigerian movies from the official release channels, free on VibeTales.",
    };
  }
  const description = `${m.title}${m.year ? ` (${m.year})` : ""} — full Nigerian movie from ${m.studio}'s official channel, playing free right here on VibeTales.`;
  return {
    title: `${m.title} — Free Nigerian Movie | VibeTales`,
    description,
    openGraph: {
      title: `${m.title} — watch free on VibeTales`,
      description,
      url: `https://vibetales-vibe-tales.vercel.app/movies/n/${m.videoId}`,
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

export default async function NollywoodPage({ params }: Params) {
  const { id } = await params;
  const movie = nollyById(id);
  if (!movie) notFound();
  return (
    <main className="min-h-dvh bg-background">
      <NollywoodPlayer movie={movie} />
      <BottomNav />
    </main>
  );
}

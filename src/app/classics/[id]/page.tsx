// ============================================================
// /classics/[id] — watch one old-school classic in-app.
// OG card carries the movie thumb so shares look like postcards.
// ============================================================
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClassicsPlayer } from "@/components/vibetales/classics-player";
import { BottomNav } from "@/components/vibetales/shell";
import { classicById, classics } from "@/lib/classics";
import { StorySignal } from "@/components/vibetales/story-signal";

type Params = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return classics.map((m) => ({ id: m.videoId }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const m = classicById(id);
  if (!m) {
    return {
      title: "Old-School Classics — Watch | VibeTales",
      description: "The golden-era Nigerian movies — witchcraft, epics and the legends. Free on VibeTales.",
    };
  }
  const description = `${m.title}${m.year ? ` (${m.year})` : ""} — classic Nigerian movie from ${m.studio}, playing free right here on VibeTales.`;
  return {
    title: `${m.title} — Free Nigerian Classic | VibeTales`,
    description,
    openGraph: {
      title: `${m.title} — watch free on VibeTales`,
      description,
      url: `https://vibetales-vibe-tales.vercel.app/classics/${m.videoId}`,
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

export default async function ClassicPage({ params }: Params) {
  const { id } = await params;
  const movie = classicById(id);
  if (!movie) notFound();
  return (
    <main className="min-h-dvh bg-background">
      <StorySignal kind="classic" title={movie.title} />
      <ClassicsPlayer movie={movie} />
      <BottomNav />
    </main>
  );
}

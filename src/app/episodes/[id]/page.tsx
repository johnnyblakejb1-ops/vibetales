// ============================================================
// /episodes/[id] — watch one studio episode in-app.
// OG card carries the episode thumb so shares look like postcards.
// ============================================================
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EpisodesPlayer } from "@/components/vibetales/episodes-player";
import { BottomNav } from "@/components/vibetales/shell";
import { episodeById, episodes } from "@/lib/studio-episodes";
import { StorySignal } from "@/components/vibetales/story-signal";

type Params = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return episodes.map((e) => ({ id: e.videoId }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const ep = episodeById(id);
  if (!ep) {
    return {
      title: "Free Episodes — Watch | VibeTales",
      description: "Full drama episodes from the studios' official channels, free on VibeTales.",
    };
  }
  const description = `${ep.title} — full episode from ${ep.studio}'s official channel, playing free right here on VibeTales. No app, no sign-up.`;
  return {
    title: `${ep.title} — Free Episode | VibeTales`,
    description,
    openGraph: {
      title: `${ep.title} — watch free on VibeTales`,
      description,
      url: `https://vibetales-vibe-tales.vercel.app/episodes/${ep.videoId}`,
      images: [{ url: ep.thumb, width: 480, height: 360 }],
      siteName: "VibeTales",
      type: "video.other",
    },
    twitter: {
      card: "summary_large_image",
      title: `${ep.title} — watch free on VibeTales`,
      description,
      images: [ep.thumb],
    },
  };
}

export default async function EpisodePage({ params }: Params) {
  const { id } = await params;
  const ep = episodeById(id);
  if (!ep) notFound();
  return (
    <main className="min-h-dvh bg-background">
      <StorySignal kind="episode" title={ep.title} />
      <EpisodesPlayer ep={ep} />
      <BottomNav />
    </main>
  );
}

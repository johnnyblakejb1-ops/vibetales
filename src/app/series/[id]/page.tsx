// ============================================================
// /series/[id] — watch one drama series: episode strip + in-app
// official-embed player. OG card carries the series cover.
// ============================================================
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SeriesPlayer } from "@/components/vibetales/series-player";
import { BottomNav } from "@/components/vibetales/shell";
import { series, seriesById } from "@/lib/yt-series";
import { StorySignal } from "@/components/vibetales/story-signal";

type Params = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return series.map((s) => ({ id: s.playlistId }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const s = seriesById(id);
  if (!s) {
    return {
      title: "Drama Series — Watch | VibeTales",
      description: "Full drama series from the official channels, free on VibeTales.",
    };
  }
  const description = `${s.title} — ${s.episodes.length} episodes from ${s.studio}'s official channel, playing free right here on VibeTales. No app, no sign-up.`;
  return {
    title: `${s.title} (${s.episodes.length} eps) — Free Series | VibeTales`,
    description,
    openGraph: {
      title: `${s.title} — binge the full series on VibeTales`,
      description,
      url: `https://vibetales-vibe-tales.vercel.app/series/${s.playlistId}`,
      images: [{ url: s.thumb, width: 480, height: 360 }],
      siteName: "VibeTales",
      type: "video.other",
    },
    twitter: {
      card: "summary_large_image",
      title: `${s.title} — binge the full series on VibeTales`,
      description,
      images: [s.thumb],
    },
  };
}

export default async function SeriesWatchPage({ params }: Params) {
  const { id } = await params;
  const show = seriesById(id);
  if (!show) notFound();
  return (
    <main className="min-h-dvh bg-background">
      <StorySignal kind="series" title={show.title} tags={[show.studio]} />
      <SeriesPlayer show={show} />
      <BottomNav />
    </main>
  );
}

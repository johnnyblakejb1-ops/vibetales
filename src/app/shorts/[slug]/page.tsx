// ============================================================
// /shorts/[slug] — watch one short drama, episode by episode.
// ============================================================
import type { Metadata } from "next";
import { ShortsPlayer } from "@/components/vibetales/shorts-player";
import { BottomNav } from "@/components/vibetales/shell";
import { shortsDetail } from "@/lib/shorts";
import { StorySignal } from "@/components/vibetales/story-signal";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const drama = await shortsDetail(slug).catch(() => null);
  if (!drama) {
    return {
      title: "Short Drama — Watch | VibeTales",
      description: "Watch short dramas free on VibeTales — bite-sized episodes, new stories daily.",
      openGraph: { title: "Short Drama — Watch | VibeTales", siteName: "VibeTales", type: "video.other" },
      twitter: { card: "summary_large_image" },
    };
  }
  const description =
    drama.description.slice(0, 180) ||
    `Watch ${drama.title} free on VibeTales — ${drama.total} bite-sized episodes.`;
  return {
    title: `${drama.title} — Short Drama | VibeTales`,
    description,
    // the share postcard: opengraph-image.tsx renders the cover + flame + link card
    openGraph: {
      title: `${drama.title} — watch free on VibeTales`,
      description,
      url: `https://vibetales-vibe-tales.vercel.app/shorts/${slug}`,
      siteName: "VibeTales",
      type: "video.other",
    },
    twitter: {
      card: "summary_large_image",
      title: `${drama.title} — watch free on VibeTales`,
      description,
    },
  };
}

export default async function ShortDramaPage({ params }: Params) {
  const { slug } = await params;
  return (
    <main className="h-[100dvh] overflow-hidden bg-black">
      <StorySignal kind="short" title={slug.replace(/[-_]+/g, " ")} />
      <ShortsPlayer slug={slug} />
      <BottomNav />
    </main>
  );
}

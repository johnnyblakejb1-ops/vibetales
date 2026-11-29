// ============================================================
// /shorts/[slug] — watch one short drama, episode by episode.
// ============================================================
import type { Metadata } from "next";
import { ShortsPlayer } from "@/components/vibetales/shorts-player";
import { BottomNav } from "@/components/vibetales/shell";
import { shortsDetail } from "@/lib/shorts";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const drama = await shortsDetail(slug).catch(() => null);
  if (!drama) {
    return { title: "Short Drama — Watch | VibeTales" };
  }
  return {
    title: `${drama.title} — Short Drama | VibeTales`,
    description:
      drama.description.slice(0, 180) ||
      `Watch ${drama.title} free on VibeTales — ${drama.total} bite-sized episodes.`,
  };
}

export default async function ShortDramaPage({ params }: Params) {
  const { slug } = await params;
  return (
    <main className="h-[100dvh] overflow-hidden bg-black">
      <ShortsPlayer slug={slug} />
      <BottomNav />
    </main>
  );
}

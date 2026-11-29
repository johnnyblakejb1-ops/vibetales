// ============================================================
// /movies/[slug] — watch one public-domain film.
// OG card carries the film's poster so shares look like postcards.
// ============================================================
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MoviesPlayer } from "@/components/vibetales/movies-player";
import { BottomNav } from "@/components/vibetales/shell";
import { movieBySlug } from "@/lib/movies";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const m = movieBySlug(slug);
  if (!m) {
    return {
      title: "Cinema — Watch | VibeTales",
      description: "Full-length public-domain movies, free on VibeTales Cinema.",
      openGraph: { title: "VibeTales Cinema", siteName: "VibeTales", type: "video.other" },
      twitter: { card: "summary_large_image" },
    };
  }
  const description =
    m.desc.slice(0, 180) ||
    `Watch ${m.title} (${m.year}) free on VibeTales — a public-domain classic, full length.`;
  return {
    title: `${m.title} (${m.year}) — Free Full Movie | VibeTales`,
    description,
    openGraph: {
      title: `${m.title} (${m.year}) — watch free on VibeTales`,
      description,
      url: `https://vibetales-vibe-tales.vercel.app/movies/${m.slug}`,
      images: [{ url: m.thumb, width: 600, height: 400 }],
      siteName: "VibeTales",
      type: "video.other",
    },
    twitter: {
      card: "summary_large_image",
      title: `${m.title} (${m.year}) — watch free on VibeTales`,
      description,
      images: [m.thumb],
    },
  };
}

export default async function MoviePage({ params }: Params) {
  const { slug } = await params;
  const movie = movieBySlug(slug);
  if (!movie) notFound();
  return (
    <main className="min-h-dvh bg-background">
      <MoviesPlayer movie={movie} />
      <BottomNav />
    </main>
  );
}

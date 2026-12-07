// ============================================================
// /movies/cameroon — the 237 scene. Full Cameroonian movies from
// the studios' and producers' own YouTube channels. Leads with
// the Top Romance rail, then every studio's shelf, all with the
// same quick search box.
// ============================================================
import type { Metadata } from "next";
import Link from "next/link";
import { Heart } from "lucide-react";
import { YtVaultBrowse } from "@/components/vibetales/yt-vault-browse";
import { BottomNav } from "@/components/vibetales/shell";
import { cameroonMovies, cameroonChannels, cameroonRomance } from "@/lib/cameroon";

export const metadata: Metadata = {
  title: "Cameroon Movies — Top Romance & Full Films (237) | VibeTales",
  description:
    "Full Cameroonian movies from the studios' own YouTube channels — Top Romance first: CameroonCINEMA, ML PRODUCTION237, G-Classconnect, WOURI TV, MC PRODUCTION, CINAF and more, streaming free.",
  openGraph: {
    title: "VibeTales — Cameroonian movies, Top Romance first, free",
    description:
      "Full Cameroonian movies from the 237 studios' own channels, streaming free on VibeTales — no app, no sign-up.",
    siteName: "VibeTales",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function CameroonMoviesPage() {
  const romance = cameroonRomance().slice(0, 16);
  return (
    <main className="min-h-dvh bg-background">
      <div className="mx-auto w-full max-w-6xl px-4 pb-28 pt-8">
        <header className="mb-8">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.25em] text-rose-400">
            <Heart className="h-4 w-4" /> Cameroon — 237
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
            Cameroonian movies, Top Romance first
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {cameroonMovies.length} complete films from the 237 studios&apos; own channels —
            love stories up top, the full wall underneath, English and French.
          </p>
          <Link
            href="/movies"
            className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-rose-400/40 bg-rose-500/10 px-3.5 py-1.5 text-[11px] font-bold text-rose-200 transition-all hover:bg-rose-500/20"
          >
            Back to all movies
          </Link>
        </header>

        <YtVaultBrowse
          items={cameroonMovies}
          channels={cameroonChannels}
          hrefBase="/movies/cm"
          romanceTitle="Top Romance"
          romance={romance}
          placeholder="Search — e.g. Love Beyond The Wheels"
        />
      </div>
      <BottomNav />
    </main>
  );
}

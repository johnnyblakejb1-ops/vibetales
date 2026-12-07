// ============================================================
// /movies/french — Nollywood en français. Full Nigerian movies
// dubbed in French from the studios' and established release
// channels' own French channels. Search + per-channel shelves.
// ============================================================
import type { Metadata } from "next";
import Link from "next/link";
import { Languages } from "lucide-react";
import { YtVaultBrowse } from "@/components/vibetales/yt-vault-browse";
import { BottomNav } from "@/components/vibetales/shell";
import { frenchMovies, frenchChannels } from "@/lib/french";

export const metadata: Metadata = {
  title: "Nollywood en Français — Full Movies Dubbed in French | VibeTales",
  description:
    "Full Nigerian movies dubbed in French — Omoni Oboli's French channel, FRANCONOLLY, FRENCHTV247, NOLLYCINÉ FRENCH and more, streaming free right here. No sign-up.",
  openGraph: {
    title: "VibeTales — Nollywood en français, film complet, free",
    description:
      "Full Nigerian movies dubbed in French, streaming free on VibeTales — no app, no sign-up.",
    siteName: "VibeTales",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function FrenchMoviesPage() {
  return (
    <main className="min-h-dvh bg-background">
      <div className="mx-auto w-full max-w-6xl px-4 pb-28 pt-8">
        <header className="mb-8">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.25em] text-blue-400">
            <Languages className="h-4 w-4" /> Nollywood en français
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
            Film nigérian complet en français
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {frenchMovies.length} complete films dubbed in French, from the studios&apos; own
            French channels — plus an <span className="font-bold text-blue-200">FR button</span> on
            every English movie player for French audio &amp; subtitles where the studio provides
            them.
          </p>
          <Link
            href="/movies"
            className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-violet-400/40 bg-violet-500/10 px-3.5 py-1.5 text-[11px] font-bold text-violet-200 transition-all hover:bg-violet-500/20"
          >
            Back to all movies
          </Link>
        </header>

        <YtVaultBrowse
          items={frenchMovies}
          channels={frenchChannels}
          hrefBase="/movies/fr"
          placeholder="Search — e.g. Embrasse-moi demain"
        />
      </div>
      <BottomNav />
    </main>
  );
}

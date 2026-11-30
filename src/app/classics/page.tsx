// ============================================================
// /classics — Old-School Nollywood. The witchcraft movies
// people still remember, the magic epics, and the legends —
// from the actors' own channels + the industry's established
// classics distributors. Official embed, played in-app.
// ============================================================
import type { Metadata } from "next";
import Link from "next/link";
import { Youtube } from "lucide-react";
import { BottomNav } from "@/components/vibetales/shell";
import { classics, classicsGroups } from "@/lib/classics";

export const metadata: Metadata = {
  title: "Old-School Nollywood Classics — Witchcraft, Epics & Legends | VibeTales",
  description:
    "The classic Nigerian movies everyone remembers — the witchcraft scares, Dragon Lord, Kanayo O Kanayo, Pete & Yul Edochie, Mama G, Aki & Pawpaw, Mr Ibu, Isakaba, Shina Rambo and more. Full movies, free, no sign-up.",
  openGraph: {
    title: "VibeTales Classics — old-school Nollywood, all free",
    description:
      "The golden-era Nigerian movies: witchcraft horror, magic epics and the legends. Full movies, free.",
    siteName: "VibeTales",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

function ClassicCard({ videoId, title, studio, thumb }: { videoId: string; title: string; studio: string; thumb: string }) {
  return (
    <Link
      href={`/classics/${videoId}`}
      className="group overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.03] transition-all hover:border-fuchsia-400/40"
    >
      <div className="relative aspect-video overflow-hidden bg-black">
        <div
          aria-hidden
          className="absolute inset-0 scale-110 blur-lg saturate-[1.3]"
          style={{ backgroundImage: `url(${thumb})`, backgroundSize: "cover" }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={thumb}
          alt={`${title} cover`}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
        <span className="absolute bottom-1.5 left-2 rounded bg-black/60 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white/90">
          {studio}
        </span>
        <span className="absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-fuchsia-600/90 text-white shadow-lg">
            <Youtube className="h-5 w-5" />
          </span>
        </span>
      </div>
      <p className="line-clamp-2 px-2.5 py-2 text-[11.5px] font-semibold leading-tight text-foreground/90">
        {title}
      </p>
    </Link>
  );
}

export default function ClassicsPage() {
  return (
    <main className="min-h-dvh bg-background">
      <div className="mx-auto w-full max-w-6xl px-4 pb-28 pt-8">
        <header className="mb-8">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.25em] text-fuchsia-400">
            <Youtube className="h-4 w-4" /> Old-School Nollywood
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
            The movies that raised us, free
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {classics.length} complete classics from the golden era — the witchcraft movies that kept
            everyone awake, Dragon Lord and the magic epics, and the legends: Kanayo, Pete &amp; Yul
            Edochie, Mama G, Aki &amp; Pawpaw, Mr Ibu and the whole crew. Playing right here, no sign-up, no exit.
          </p>
        </header>

        {classicsGroups.map((g) => (
          <section key={g.group} className="mb-10">
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">
                {g.group}
              </h2>
              <span className="text-[11px] text-muted-foreground/70">{g.items.length} movies</span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {g.items.map((m) => (
                <ClassicCard key={m.videoId} videoId={m.videoId} title={m.title} studio={m.studio} thumb={m.thumb} />
              ))}
            </div>
          </section>
        ))}
      </div>
      <BottomNav />
    </main>
  );
}

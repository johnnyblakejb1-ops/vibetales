// ============================================================
// /classics — Old-School Nollywood. The witchcraft movies
// people still remember, the magic epics, and the legends —
// from the actors' own channels + the industry's established
// classics distributors. Official embed, played in-app.
// NOW WITH SEARCH: type "Isakaba", "Kanayo", "vampire"…
// ============================================================
import type { Metadata } from "next";
import { Youtube } from "lucide-react";
import { BottomNav } from "@/components/vibetales/shell";
import { ClassicsBrowse } from "@/components/vibetales/classics-browse";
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

        <ClassicsBrowse classics={classics} groups={classicsGroups} />
      </div>
      <BottomNav />
    </main>
  );
}

import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowLeft,
  BookHeart,
  BookOpen,
  Clock,
  MoonStar,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { serials, clock } from "@/lib/serials";
import { books, fmtMinutes } from "@/lib/books";
import TalesShelf from "@/components/vibetales/tales-shelf";

export const metadata: Metadata = {
  title: "Tales — VibeTales",
  description:
    "Original binge serials written for VibeTales — sweet romance, small-hours horror, comedy, thrillers and wonder-first fantasy, every episode on a cliffhanger. Plus the Library: 60+ full-length public-domain books that grow every week, from Austen and the Brontës to the original Grimm, Andersen and Lang fairy tales, a shelf en français, an After Dark shelf, and the classics vault. All free.",
};

export default function TalesPage() {
  const totalEpisodes = serials.reduce((a, s) => a + s.episodes.length, 0);
  const totalMinutes = serials.reduce((a, s) => a + s.minutes, 0);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <div className="mx-auto w-full max-w-5xl px-4 pb-24 pt-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to VibeTales
        </Link>

        {/* hero */}
        <div className="mt-6 overflow-hidden rounded-3xl border border-white/[0.09] bg-gradient-to-br from-amber-500/[0.12] via-rose-500/[0.10] to-transparent p-6 sm:p-9">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-rose-600 shadow-[0_0_24px_-6px_oklch(0.78_0.16_60/0.9)]">
              <BookHeart className="h-6 w-6 text-white" />
            </span>
            <div>
              <p className="eyebrow">Alice&apos;s wonderland — now with teeth</p>
              <h1 className="grad-kinetic font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                Tales
              </h1>
            </div>
          </div>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Original serials written for VibeTales — sweet enough to blush at, scary enough to
            check the door twice, funny enough to wake the house. Long episodes, real endings
            that cut on a cliffhanger, and a next episode one tap away. Pick a world below. We
            dare you to stop at one.
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1 rounded-full border border-rose-400/25 bg-rose-500/10 px-3 py-1">
              <Sparkles className="h-3.5 w-3.5 text-rose-400" /> {serials.length} original serials
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/25 bg-amber-500/10 px-3 py-1">
              <BookHeart className="h-3.5 w-3.5 text-amber-400" /> {totalEpisodes} episodes ·{" "}
              {clock(totalMinutes)} of reading
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-red-400/25 bg-red-500/10 px-3 py-1">
              <MoonStar className="h-3.5 w-3.5 text-red-400" /> Cliffhanger endings, every episode
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/25 bg-sky-500/10 px-3 py-1">
              <BookOpen className="h-3.5 w-3.5 text-sky-400" /> {books.length} whole books ·{" "}
              {fmtMinutes(books.reduce((a, b) => a + b.minutes, 0))} of reading
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Classics vault stays
              family-safe
            </span>
          </div>
          <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Clock className="h-3 w-3" /> Long episodes on purpose — the house style is a{" "}
            <span className="font-semibold text-foreground/80">23-minute</span> read, not a
            two-minute snack.
          </p>
        </div>

        <TalesShelf serialList={serials} />
      </div>
    </div>
  );
}

import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowLeft,
  BookHeart,
  ShieldCheck,
  Sparkles,
  Clock,
  ChevronRight,
} from "lucide-react";
import { tales } from "@/lib/tales";

export const metadata: Metadata = {
  title: "Sweet Tales — VibeTales",
  description:
    "Alice's wonderland shelf — sweet, family-safe public-domain classics from Project Gutenberg, free to read forever.",
};

const TAG_CLS: Record<string, string> = {
  bedtime: "bg-violet-500/15 text-violet-300 border-violet-400/25",
  funny: "bg-amber-500/15 text-amber-300 border-amber-400/25",
  fairy: "bg-rose-500/15 text-rose-300 border-rose-400/25",
  animals: "bg-emerald-500/15 text-emerald-300 border-emerald-400/25",
  classic: "bg-cyan-500/15 text-cyan-300 border-cyan-400/25",
  folk: "bg-sky-500/15 text-sky-300 border-sky-400/25",
  love: "bg-pink-500/15 text-pink-300 border-pink-400/25",
  adventure: "bg-orange-500/15 text-orange-300 border-orange-400/25",
};

export default function TalesPage() {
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
              <p className="eyebrow">Alice&apos;s wonderland shelf</p>
              <h1 className="grad-kinetic font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
                Sweet Tales
              </h1>
            </div>
          </div>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Alice went down the rabbit hole and came back with the warmest
            stories in the public domain — Wilde, Andersen, Jacobs, Potter and
            friends. No nightmare fuel, no cliff-hangers. Just the gentle,
            silly, golden tales the whole house leans in for.
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Family-safe
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/25 bg-amber-500/10 px-3 py-1">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" /> Public domain — free forever
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-rose-400/25 bg-rose-500/10 px-3 py-1">
              <BookHeart className="h-3.5 w-3.5 text-rose-400" /> {tales.length} tales and growing
            </span>
          </div>
        </div>

        {/* shelf */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {tales.map((t) => (
            <Link
              key={t.slug}
              href={`/tales/${t.slug}`}
              className="glass glass-top card-neon group relative overflow-hidden rounded-2xl p-5"
            >
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-display font-bold tracking-tight transition-colors group-hover:text-amber-300">
                  {t.title}
                </h2>
                <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" /> {t.minutes} min
                </span>
              </div>
              <p className="mt-0.5 text-xs font-semibold text-amber-400/90">{t.author}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.blurb}</p>
              <div className="mt-3 flex items-center justify-between">
                <div className="flex flex-wrap gap-1.5">
                  {t.tags.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize ${
                        TAG_CLS[tag] ?? "border-border/60 bg-white/[0.04] text-muted-foreground"
                      }`}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300">
                  Read
                  <ChevronRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* what's next from Alice */}
        <div className="mt-8 rounded-2xl border border-dashed border-border/60 p-6 text-center text-sm leading-relaxed text-muted-foreground">
          Alice is still out hunting in the wonderland —{" "}
          <span className="font-semibold text-foreground/80">African Storybook</span>{" "}
          tales and more classics are on their way to this shelf.
        </div>
      </div>
    </div>
  );
}

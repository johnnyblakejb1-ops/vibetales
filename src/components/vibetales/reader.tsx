"use client";

import { useEffect } from "react";
import { useVibe, isUnlocked } from "@/lib/store";
import { getSeries } from "@/content";
import { AdSlot, SponsoredLink } from "./monetize";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, Lock, Share2, Gem, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function ReaderView({ id, ep }: { id: string; ep: number }) {
  const navigate = useVibe((s) => s.navigate);
  const unlocked = useVibe((s) => s.unlocked);
  const setProgress = useVibe((s) => s.setProgress);
  const { toast } = useToast();

  const series = getSeries(id);
  const episode = series?.episodes.find((e) => e.n === ep);

  useEffect(() => {
    if (series && episode) setProgress(series.id, ep);
    // scroll to top on episode change
    window.scrollTo({ top: 0 });
  }, [id, ep]);

  if (!series || !episode) {
    return <p className="text-muted-foreground">Episode not found.</p>;
  }

  const locked = !!episode.premium && !isUnlocked(unlocked, series.id);
  const paragraphs = episode.body.split("\n\n");
  const teaser = paragraphs.slice(0, 2).join("\n\n");
  const prev = series.episodes.find((e) => e.n === ep - 1);
  const next = series.episodes.find((e) => e.n === ep + 1);

  async function share() {
    const text = `${series!.title} — Episode ${episode!.n}: ${episode!.title}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: text, text: `${text}\n\n${episode!.hook}`, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(`${text}\n${window.location.href}`);
        toast({ title: "Link copied", description: "Paste it in your WhatsApp status." });
      }
    } catch {
      // user cancelled
    }
  }

  return (
    <article className="mx-auto max-w-2xl">
      <button
        onClick={() => navigate({ name: "series", id: series.id })}
        className="mb-5 flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> {series.title}
      </button>

      <header className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-amber-500">
          Episode {episode.n} of {series.episodes.length}
        </p>
        <h1 className="text-2xl font-bold leading-tight sm:text-3xl">{episode.title}</h1>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Clock className="h-3.5 w-3.5" /> {episode.minutes} min read
        </p>
      </header>

      {locked ? (
        <div className="mt-6">
          <div className="whitespace-pre-line font-serif text-[15.5px] leading-7 text-foreground/90">
            {teaser}
          </div>
          <div className="relative mt-4 overflow-hidden rounded-2xl border border-amber-500/30 bg-gradient-to-b from-amber-500/10 to-transparent p-6 text-center">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-background/80 to-transparent" />
            <div className="mx-auto mt-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/15">
              <Lock className="h-5 w-5 text-amber-500" />
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{episode.hook}</p>
            <p className="mt-1 text-sm font-semibold">
              Unlock the full episode for {500} FCFA
            </p>
            <Button
              onClick={() => navigate({ name: "unlock" })}
              className="mt-4 bg-amber-500 font-semibold text-black hover:bg-amber-400"
            >
              <Gem className="mr-1.5 h-4 w-4" /> Unlock with diamonds
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-6 space-y-4">
            {paragraphs.slice(0, 3).map((p, i) => (
              <p key={i} className="whitespace-pre-line font-serif text-[15.5px] leading-7 text-foreground/90">
                {p}
              </p>
            ))}
          </div>

          {paragraphs.length > 3 && (
            <>
              <AdSlot variant="inline" className="my-6" />
              <div className="space-y-4">
                {paragraphs.slice(3).map((p, i) => (
                  <p key={i} className="whitespace-pre-line font-serif text-[15.5px] leading-7 text-foreground/90">
                    {p}
                  </p>
                ))}
              </div>
            </>
          )}

          <div className="mt-8 rounded-xl border border-rose-500/25 bg-rose-500/[0.05] p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-rose-500">
              Cliffhanger
            </p>
            <p className="mt-1.5 text-sm font-medium leading-relaxed">{episode.hook}</p>
          </div>

          <div className="mt-6 flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              {prev ? (
                <Button
                  variant="outline"
                  onClick={() => navigate({ name: "reader", id: series.id, ep: prev.n })}
                >
                  <ArrowLeft className="mr-1 h-4 w-4" /> Episode {prev.n}
                </Button>
              ) : (
                <Button variant="outline" onClick={() => navigate({ name: "series", id: series.id })}>
                  All episodes
                </Button>
              )}
              {next ? (
                <Button
                  onClick={() => navigate({ name: "reader", id: series.id, ep: next.n })}
                  className="bg-amber-500 font-semibold text-black hover:bg-amber-400"
                >
                  {next.premium && !isUnlocked(unlocked, series.id) ? (
                    <>
                      <Lock className="mr-1 h-4 w-4" /> Next: locked
                    </>
                  ) : (
                    <>
                      Episode {next.n} <ArrowRight className="ml-1 h-4 w-4" />
                    </>
                  )}
                </Button>
              ) : (
                <Button variant="outline" onClick={share}>
                  <Share2 className="mr-1 h-4 w-4" /> Share the end
                </Button>
              )}
            </div>
            <Button variant="secondary" onClick={share}>
              <Share2 className="mr-1.5 h-4 w-4" /> Share this episode
            </Button>
            <SponsoredLink label="Sponsored: today's picks" />
          </div>
        </>
      )}
    </article>
  );
}

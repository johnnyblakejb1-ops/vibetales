"use client";

// ============================================================
// Jokes v2 — the comedy wire. Pull-tab punchlines on glass
// cards, reactions and threads under every joke.
// ============================================================
import { useState } from "react";
import { allJokes } from "@/content";
import { SponsoredLink } from "./monetize";
import { ReactionButtons, CommentsPanel } from "./social";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Share2, Laugh, ChevronDown } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

function JokeCard({ id, setup, punchline, tag }: { id: string; setup: string; punchline: string; tag: string }) {
  const [open, setOpen] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const { toast } = useToast();

  async function share() {
    const text = `${setup}\n\n...${punchline}\n\n(via VibeTales)`;
    try {
      if (navigator.share) {
        await navigator.share({ text });
      } else {
        await navigator.clipboard.writeText(text);
        toast({ title: "Joke copied", description: "Send it to the group chat." });
      }
    } catch {
      // cancelled
    }
  }

  return (
    <div className="glass glass-top relative overflow-hidden rounded-2xl">
      <span className="absolute inset-y-4 left-0 w-[3px] rounded-full bg-gradient-to-b from-violet-500 via-fuchsia-500 to-cyan-400" />
      <div className="p-4 pl-5">
        <div className="flex items-start justify-between gap-2">
          <Badge variant="secondary" className="text-[10px] uppercase tracking-wider">
            {tag}
          </Badge>
          <Button variant="ghost" size="icon" onClick={share} aria-label="Share joke" className="h-7 w-7 shrink-0">
            <Share2 className="h-3.5 w-3.5" />
          </Button>
        </div>
        <p className="mt-2.5 text-sm leading-relaxed">{setup}</p>
        <button
          onClick={() => setOpen((o) => !o)}
          className="mt-3 flex w-full items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.03] px-3.5 py-2.5 text-left transition-colors hover:border-fuchsia-400/40"
          aria-expanded={open}
        >
          <span className="text-sm font-medium text-fuchsia-300">
            {open ? "Punchline:" : "Tap for the punchline…"}
            {open && <span className="mt-0.5 block font-normal text-foreground">{punchline}</span>}
          </span>
          <ChevronDown className={cn("h-4 w-4 shrink-0 text-fuchsia-300 transition-transform", open && "rotate-180")} />
        </button>

        <div className="mt-3 border-t border-white/[0.06] pt-3">
          <ReactionButtons
            target={`joke:${id}`}
            size="sm"
            onToggleComments={() => setCommentsOpen((o) => !o)}
          />
        </div>
        {commentsOpen && (
          <div className="mt-2">
            <CommentsPanel target={`joke:${id}`} />
          </div>
        )}
      </div>
    </div>
  );
}

export function JokesView() {
  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl border border-white/[0.09] bg-white/[0.02] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-14 -top-20 h-52 w-52 rounded-full bg-[radial-gradient(circle,oklch(0.72_0.19_328/0.4),transparent_65%)] blur-3xl" />
        <div className="scanlines pointer-events-none absolute inset-0 opacity-20" />
        <div className="relative">
          <p className="eyebrow mb-2">Comedy channel</p>
          <h1 className="flex items-center gap-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            <Laugh className="h-8 w-8 text-fuchsia-400" />
            <span className="grad-kinetic">The Comedy Wire</span>
          </h1>
          <p className="mt-2 max-w-lg text-sm text-muted-foreground">
            Original, home-grown humour. Tap to reveal, laugh, react, argue in the comments.
          </p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {allJokes.map((j) => (
          <JokeCard key={j.id} {...j} />
        ))}
      </div>

      <SponsoredLink />
    </div>
  );
}

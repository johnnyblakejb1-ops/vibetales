"use client";

import { useState } from "react";
import { allJokes } from "@/content";
import { AdSlot, SponsoredLink } from "./monetize";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Share2, Laugh } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

function JokeCard({ setup, punchline, tag }: { setup: string; punchline: string; tag: string }) {
  const [open, setOpen] = useState(false);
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
    <div className="rounded-xl border border-border/60 bg-card p-4">
      <Badge variant="secondary" className="text-[10px] uppercase tracking-wider">
        {tag}
      </Badge>
      <p className="mt-2.5 text-sm leading-relaxed">{setup}</p>
      <div className="mt-3 flex items-center justify-between gap-3">
        <button
          onClick={() => setOpen((o) => !o)}
          className="text-left text-sm font-medium text-amber-500 transition-colors hover:text-amber-400"
          aria-expanded={open}
        >
          {open ? "Punchline:" : "Tap for punchline..."}
          {open && <span className="block text-foreground">{punchline}</span>}
        </button>
        <Button variant="ghost" size="icon" onClick={share} aria-label="Share joke" className="shrink-0">
          <Share2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

export function JokesView() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <Laugh className="h-6 w-6 text-amber-500" /> Jokes
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Original, home-grown humour. Tap to reveal, share to the group.
        </p>
      </div>

      <AdSlot variant="banner" />

      <div className="space-y-4">
        {allJokes.map((j, i) => (
          <div key={j.id}>
            <JokeCard {...j} />
            {(i + 1) % 4 === 0 && <AdSlot variant="inline" className="mt-4" />}
          </div>
        ))}
      </div>

      <SponsoredLink />
    </div>
  );
}

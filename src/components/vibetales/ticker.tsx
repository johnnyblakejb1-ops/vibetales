"use client";

// ============================================================
// VibeTickerBar — the slim live-wire strip under the header.
// A message slides through every cycle, each with its own neon
// accent line, like a transmission feed from the future.
// ============================================================
import { useEffect, useState } from "react";
import {
  Flame,
  Sparkles,
  Clapperboard,
  BookOpenText,
  Laugh,
  Gem,
} from "lucide-react";
import { cn } from "@/lib/utils";

const MESSAGES = [
  {
    text: "Enjoy the best of entertainment with us — VibeTales brings you the very best of every story.",
    bar: "from-violet-500 via-fuchsia-500 to-cyan-400",
    Icon: Flame,
  },
  {
    text: "Feel the vibes. Enjoy the tales. Only here, only on VibeTales.",
    bar: "from-fuchsia-500 via-pink-500 to-violet-500",
    Icon: Sparkles,
  },
  {
    text: "Hot drama, sweet romance and twists you won't see coming — new episodes every week.",
    bar: "from-emerald-400 via-teal-400 to-cyan-500",
    Icon: Clapperboard,
  },
  {
    text: "Your next favourite story is already waiting on the shelf. Dive in.",
    bar: "from-cyan-400 via-sky-500 to-indigo-500",
    Icon: BookOpenText,
  },
  {
    text: "From Papa's Will to Hostel 12 — binge the tales everyone is talking about.",
    bar: "from-rose-500 via-red-500 to-fuchsia-500",
    Icon: Flame,
  },
  {
    text: "Read. Watch. Laugh. Live the vibe — VibeTales, entertainment front to back.",
    bar: "from-indigo-500 via-violet-500 to-fuchsia-400",
    Icon: Laugh,
  },
  {
    text: "Premium stories from 500 FCFA — unlock once, read forever.",
    bar: "from-amber-400 via-yellow-400 to-orange-500",
    Icon: Gem,
  },
];

const CYCLE_MS = 4500;

export function VibeTickerBar() {
  const [i, setI] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % MESSAGES.length), CYCLE_MS);
    return () => clearInterval(t);
  }, []);

  const m = MESSAGES[i];

  return (
    // key={i} remounts the strip each cycle so both the accent line
    // and the slide-in animation replay — "another style each cycle".
    <div
      key={i}
      className="relative flex h-9 items-center justify-center overflow-hidden bg-[oklch(0.12_0.03_292/80%)] px-8 backdrop-blur-xl animate-in fade-in duration-700"
      role="status"
      aria-live="off"
    >
      {/* the live-wire accent line */}
      <span
        className={cn(
          "absolute inset-x-0 bottom-0 h-[2px] animate-in fade-in bg-gradient-to-r duration-700",
          m.bar,
        )}
      />
      <span
        className={cn(
          "mr-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-r shadow-[0_0_10px_2px_oklch(0.7_0.2_320/0.7)]",
          m.bar,
        )}
      />
      <m.Icon className="mr-2 hidden h-3.5 w-3.5 shrink-0 text-white/70 sm:block" />
      <p className="truncate text-center text-[11px] font-medium tracking-wide text-foreground/85 animate-in fade-in slide-in-from-bottom-2 duration-700 sm:text-[12.5px]">
        {m.text}
      </p>
    </div>
  );
}

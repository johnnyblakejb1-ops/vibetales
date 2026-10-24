"use client";

// ============================================================
// VibeTickerBar — the slim, colourful message strip that lives
// at the top of the app (where the old nav links used to be).
// A friendly welcome message slides through; every time it
// completes a cycle it comes back with a brand-new colour style.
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
    bar: "from-amber-500 via-rose-500 to-fuchsia-600",
    Icon: Flame,
  },
  {
    text: "Feel the vibes. Enjoy the tales. Only here, only on VibeTales.",
    bar: "from-violet-600 via-fuchsia-500 to-pink-500",
    Icon: Sparkles,
  },
  {
    text: "Hot drama, sweet romance and twists you won't see coming — new episodes every week.",
    bar: "from-emerald-500 via-teal-500 to-cyan-600",
    Icon: Clapperboard,
  },
  {
    text: "Your next favourite story is already waiting on the shelf. Dive in.",
    bar: "from-sky-500 via-blue-500 to-indigo-600",
    Icon: BookOpenText,
  },
  {
    text: "From Papa's Will to Hostel 12 — binge the tales everyone is talking about.",
    bar: "from-orange-500 via-red-500 to-rose-600",
    Icon: Flame,
  },
  {
    text: "Read. Watch. Laugh. Live the vibe — VibeTales, entertainment front to back.",
    bar: "from-purple-600 via-violet-500 to-amber-500",
    Icon: Laugh,
  },
  {
    text: "Premium stories from 500 FCFA — unlock once, read forever.",
    bar: "from-fuchsia-600 via-purple-600 to-indigo-700",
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
    // key={i} remounts the strip each cycle so both the colour style
    // and the slide-in animation replay — "another style each cycle".
    <div
      key={i}
      className={cn(
        "relative flex h-9 items-center justify-center overflow-hidden bg-gradient-to-r px-8 animate-in fade-in duration-700",
        m.bar,
      )}
      role="status"
      aria-live="off"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_130%,rgba(255,255,255,0.28),transparent_60%)]" />
      <m.Icon className="mr-2 h-3.5 w-3.5 shrink-0 text-white/90" />
      <p className="truncate text-center text-[11px] font-semibold tracking-wide text-white drop-shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-700 sm:text-[13px]">
        {m.text}
      </p>
    </div>
  );
}

"use client";

// ============================================================
// Live Signal Strip v3 — the platform's status wire.
// Left: a real LIVE chip with the platform's actual numbers
// (series · episodes · jokes, straight from the content layer).
// Right: one rotating broadcast line, cross-faded — no more
// rainbow banner cycling. Calm, engineered, 2050.
// ============================================================
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { series, allJokes, totalMinutes } from "@/content";

const MESSAGES = [
  "Enjoy the best of entertainment with us — VibeTales brings you the very best of every story.",
  "Feel the vibes. Enjoy the tales. Only here, only on VibeTales.",
  "Hot drama, sweet romance and twists you won't see coming — new episodes every week.",
  "Premium stories from 500 FCFA — unlock once, read forever.",
];

const CYCLE_MS = 6000;

export function LiveSignalStrip() {
  const [i, setI] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % MESSAGES.length), CYCLE_MS);
    return () => clearInterval(t);
  }, []);

  const epCount = series.reduce((acc, s) => acc + s.episodes.length, 0);
  const minutes = series.reduce((acc, s) => acc + totalMinutes(s), 0);

  return (
    <div className="relative flex h-9 items-center border-b border-white/[0.05] bg-[oklch(0.1_0.026_290/72%)] px-4 backdrop-blur-xl">
      {/* live chip with real counts */}
      <span className="flex shrink-0 items-center gap-2 pr-3 font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-300/90">
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-70" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_2px_oklch(0.79_0.13_215/0.8)]" />
        </span>
        LIVE
        <span className="hidden text-white/45 sm:inline">
          {series.length} series · {epCount} episodes · {Math.round(minutes / 60)}h+ · {allJokes.length} jokes
        </span>
      </span>

      {/* rotating broadcast line — cross-fade, centred in the remaining space */}
      <span className="relative h-full min-w-0 flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.p
            key={i}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 flex items-center justify-center truncate px-2 text-center text-[11px] font-medium tracking-wide text-foreground/75 sm:text-[12px]"
          >
            {MESSAGES[i]}
          </motion.p>
        </AnimatePresence>
      </span>

      {/* the wire's signature gradient edge */}
      <span className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-violet-500/60 via-fuchsia-500/40 to-cyan-400/60" />
    </div>
  );
}

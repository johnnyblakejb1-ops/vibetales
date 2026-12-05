"use client";
// ============================================================
// CardProbe — Layer 1 silent-signal hardware for product cards.
// Watches how long a card holds the visitor's eyes
// (IntersectionObserver, no clicks needed — wanting shows before
// clicking) and keeps a registry of what is on screen right now,
// so the scroll slow-down detector in VibeAds can name the exact
// product the eye caught on. Reports into VibeBrain.
// ============================================================
import { useEffect, useRef } from "react";
import { trackProductDwell } from "@/lib/vibe-brain";

/* live registry: product id → how much of its card is on screen */
const visible = new Map<string, number>();

export function mostVisibleCard(): string | null {
  let best: { id: string; r: number } | null = null;
  for (const [id, r] of visible) if (!best || r > best.r) best = { id, r };
  return best && best.r >= 0.4 ? best.id : null;
}

/* attach to a card's root element; dwell ≥1.5s is reported on exit */
export function useCardDwell(id: string) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    let since = 0;

    const flush = () => {
      if (!since) return;
      const ms = Date.now() - since;
      since = 0;
      if (ms >= 1500) trackProductDwell(id, ms);
    };

    const io = new IntersectionObserver(
      (entries) => {
        const e = entries[0];
        if (e.intersectionRatio >= 0.45) {
          if (!since) since = Date.now();
          visible.set(id, e.intersectionRatio);
        } else {
          visible.delete(id);
          flush();
        }
      },
      { threshold: [0, 0.45, 0.75, 1] }
    );
    io.observe(el);

    const onVis = () => { if (document.hidden) flush(); };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      io.disconnect();
      visible.delete(id);
      document.removeEventListener("visibilitychange", onVis);
      flush();
    };
  }, [id]);

  return ref;
}

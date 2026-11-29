"use client";

// ============================================================
// Shared screen-fit control for the drama players.
// "contain" shows the whole frame (no cropping — characters fully
// visible); "cover" fills the screen edge-to-edge (cinematic, but
// crops). The choice persists and syncs across every open player.
// ============================================================
import { useCallback, useEffect, useState } from "react";

export type ScreenFit = "contain" | "cover";
const KEY = "vt_shorts_fit";
const EVT = "vt-fit-change";

export function useScreenFit() {
  const [fit, setFit] = useState<ScreenFit>("contain");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved === "contain" || saved === "cover") setFit(saved);
    } catch {
      // private mode — default
    }
    const sync = (e: Event) => {
      const detail = (e as CustomEvent<ScreenFit>).detail;
      if (detail === "contain" || detail === "cover") setFit(detail);
    };
    window.addEventListener(EVT, sync);
    return () => window.removeEventListener(EVT, sync);
  }, []);

  const toggleFit = useCallback(() => {
    setFit((cur) => {
      const next: ScreenFit = cur === "contain" ? "cover" : "contain";
      try {
        localStorage.setItem(KEY, next);
      } catch {
        // ignore
      }
      window.dispatchEvent(new CustomEvent(EVT, { detail: next }));
      return next;
    });
  }, []);

  return { fit, toggleFit };
}

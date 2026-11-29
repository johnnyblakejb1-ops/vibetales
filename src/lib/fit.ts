"use client";

// ============================================================
// Shared screen-size control for the drama players (v2).
//
// · "916"  — the TikTok stage: on phones the whole picture always
//            fits the screen (no crop, no giant faces); on desktop
//            it becomes a centered 9:16 column with the page
//            visible around it, exactly like tiktok.com.
// · "fill" — edge-to-edge cinematic cover (crops the sides).
//
// The storage key is versioned: everyone who ever saved an old
// preference starts fresh on the TikTok stage.
// ============================================================
import { useCallback, useEffect, useState } from "react";

export type ScreenMode = "916" | "fill";
const KEY = "vt_shorts_fit_v2";
const EVT = "vt-fit-change-v2";

export function useScreenMode() {
  const [mode, setModeState] = useState<ScreenMode>("916");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved === "916" || saved === "fill") setModeState(saved);
    } catch {
      // private mode — default
    }
    const sync = (e: Event) => {
      const detail = (e as CustomEvent<ScreenMode>).detail;
      if (detail === "916" || detail === "fill") setModeState(detail);
    };
    window.addEventListener(EVT, sync);
    return () => window.removeEventListener(EVT, sync);
  }, []);

  const setMode = useCallback((next: ScreenMode) => {
    setModeState(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent(EVT, { detail: next }));
  }, []);

  const toggleMode = useCallback(() => {
    setModeState((cur) => {
      const next: ScreenMode = cur === "916" ? "fill" : "916";
      try {
        localStorage.setItem(KEY, next);
      } catch {
        // ignore
      }
      window.dispatchEvent(new CustomEvent(EVT, { detail: next }));
      return next;
    });
  }, []);

  return { mode, setMode, toggleMode };
}

/** Wrapper box for the video/poster in each mode. */
export function stageWrap(mode: ScreenMode): string {
  return mode === "916"
    ? "absolute inset-0 flex items-center justify-center overflow-hidden"
    : "absolute inset-0 overflow-hidden";
}

/** Classes for the video/poster element itself in each mode. */
export function stageMedia(mode: ScreenMode): string {
  return mode === "fill"
    ? "absolute inset-0 h-full w-full object-cover"
    : "h-full w-full object-contain md:w-auto md:rounded-2xl md:shadow-[0_0_90px_rgba(168,85,247,0.22)]";
}

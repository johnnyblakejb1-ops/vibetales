"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type View =
  | { name: "home" }
  | { name: "list"; category: "DRAMA" | "AI" }
  | { name: "series"; id: string }
  | { name: "reader"; id: string; ep: number }
  | { name: "jokes" }
  | { name: "unlock" };

type Profile = { username: string; token: string };

type VibeState = {
  history: View[];
  view: View;
  unlocked: string[]; // series ids unlocked via diamonds
  progress: Record<string, number>; // seriesId -> last episode read
  profile: Profile | null; // signed-in reader (@name + token)
  authOpen: boolean; // the Join / Login dialog
  navigate: (v: View) => void;
  back: () => void;
  unlockSeries: (id: string | null) => void; // null = unlock all
  setProgress: (seriesId: string, ep: number) => void;
  setProfile: (p: Profile | null) => void;
  setAuthOpen: (open: boolean) => void;
};

export const useVibe = create<VibeState>()(
  persist(
    (set, get) => ({
      history: [],
      view: { name: "home" },
      unlocked: [],
      progress: {},
      profile: null,
      authOpen: false,
      navigate: (v) =>
        set((s) => ({ view: v, history: [...s.history, s.view].slice(-40) })),
      back: () => {
        const h = get().history;
        if (h.length === 0) {
          set({ view: { name: "home" } });
          return;
        }
        set({ view: h[h.length - 1], history: h.slice(0, -1) });
      },
      unlockSeries: (id) =>
        set((s) => ({
          unlocked:
            id === null
              ? ["*"]
              : s.unlocked.includes("*") || s.unlocked.includes(id)
                ? s.unlocked
                : [...s.unlocked, id],
        })),
      setProgress: (seriesId, ep) =>
        set((s) => ({ progress: { ...s.progress, [seriesId]: ep } })),
      setProfile: (p) => set({ profile: p }),
      setAuthOpen: (open) => set({ authOpen: open }),
    }),
    {
      name: "vibetales-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        unlocked: s.unlocked,
        progress: s.progress,
        profile: s.profile,
      }),
    },
  ),
);

export function isUnlocked(unlocked: string[], seriesId: string): boolean {
  return unlocked.includes("*") || unlocked.includes(seriesId);
}

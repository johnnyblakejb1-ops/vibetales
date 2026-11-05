"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type View =
  | { name: "home" }
  | { name: "list"; category: "DRAMA" | "AI" | "ALL"; genre?: string }
  | { name: "series"; id: string }
  | { name: "reader"; id: string; ep: number }
  | { name: "jokes" }
  | { name: "library" }
  | { name: "unlock" };

/** One episode the reader saved for offline reading (device storage). */
export type SavedEpisode = {
  key: string; // `${seriesId}:${ep}`
  seriesId: string;
  seriesTitle: string;
  ep: number;
  epTitle: string;
  minutes: number;
  hook: string;
  body: string;
  gradient: string;
  icon: string;
  savedAt: string;
};

type Profile = { username: string; token: string };

/** An episode the Owner added to an existing story from the Owner Room. */
export type ExtraEpisodeMeta = {
  id: number;
  n: number;
  title: string;
  minutes: number;
  hook: string;
  locked: boolean;
};

type EpisodeStatePayload = {
  ok: boolean;
  ready: boolean;
  series: { id: string; title: string; tagline: string; episodes: { n: number; title: string; minutes: number; hook: string }[] }[];
  locks: Record<string, Record<string, boolean>>;
  extras: Record<string, ExtraEpisodeMeta[]>;
};

type VibeState = {
  history: View[];
  view: View;
  unlocked: string[]; // series ids unlocked on THIS device (legacy codes)
  progress: Record<string, number>; // seriesId -> last episode read
  profile: Profile | null; // signed-in reader (@name + token)
  authOpen: boolean; // the Join / Login dialog
  pendingUnlock: { id: string; ep: number } | null; // the locked episode the reader came from
  serverUnlocked: string[]; // unlocks tied to the reader's account (Owner grants + redeemed codes)
  library: SavedEpisode[]; // episodes saved on this device for offline reading
  matureOk: boolean; // reader confirmed 18+ for Mature stories on this device
  episodeState: {
    loaded: boolean;
    ready: boolean;
    locks: Record<string, Record<string, boolean>>;
    extras: Record<string, ExtraEpisodeMeta[]>;
  };
  navigate: (v: View) => void;
  back: () => void;
  unlockSeries: (id: string | null) => void; // null = unlock all (this device)
  setProgress: (seriesId: string, ep: number) => void;
  setProfile: (p: Profile | null) => void;
  setAuthOpen: (open: boolean) => void;
  setPendingUnlock: (v: { id: string; ep: number } | null) => void;
  setServerUnlocked: (ids: string[]) => void;
  saveToLibrary: (item: SavedEpisode) => void;
  removeFromLibrary: (key: string) => void;
  setMatureOk: (v: boolean) => void;
  loadEpisodeState: () => Promise<void>;
  refreshMyUnlocks: () => Promise<string[]>;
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
      pendingUnlock: null,
      serverUnlocked: [],
      library: [],
      matureOk: false,
      episodeState: { loaded: false, ready: true, locks: {}, extras: {} },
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
      setProfile: (p) => set({ profile: p, serverUnlocked: p ? get().serverUnlocked : [] }),
      setAuthOpen: (open) => set({ authOpen: open }),
      setPendingUnlock: (v) => set({ pendingUnlock: v }),
      setServerUnlocked: (ids) => set({ serverUnlocked: ids }),
      saveToLibrary: (item) =>
        set((s) => ({
          // newest first, no duplicates; keep the shelf at a sane size
          library: [item, ...s.library.filter((x) => x.key !== item.key)].slice(0, 60),
        })),
      removeFromLibrary: (key) =>
        set((s) => ({ library: s.library.filter((x) => x.key !== key) })),
      setMatureOk: (v) => set({ matureOk: v }),
      loadEpisodeState: async () => {
        if (get().episodeState.loaded) return;
        try {
          const res = await fetch("/api/episodes/state", { cache: "no-store" });
          const data = (await res.json()) as EpisodeStatePayload;
          if (res.ok && data.ok) {
            set({
              episodeState: {
                loaded: true,
                ready: data.ready,
                locks: data.locks ?? {},
                extras: data.extras ?? {},
              },
            });
          }
        } catch {
          // offline — the app still works with built-in lock states
        }
      },
      refreshMyUnlocks: async () => {
        const p = get().profile;
        if (!p) return [];
        try {
          const res = await fetch("/api/unlocks", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "check", username: p.username, token: p.token }),
          });
          const data = await res.json().catch(() => ({}));
          if (res.ok && data.ok) {
            const ids = (data.unlocked as string[]) ?? [];
            set({ serverUnlocked: ids });
            return ids;
          }
        } catch {
          // offline — try again later
        }
        return get().serverUnlocked;
      },
    }),
    {
      name: "vibetales-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        unlocked: s.unlocked,
        progress: s.progress,
        profile: s.profile,
        library: s.library,
        matureOk: s.matureOk,
      }),
    },
  ),
);

/** Device unlocks + account unlocks combined. */
export function allUnlocked(device: string[], account: string[], seriesId: string): boolean {
  return (
    device.includes("*") ||
    device.includes(seriesId) ||
    account.includes("*") ||
    account.includes(seriesId)
  );
}

/** Back-compat helper (device-only). Prefer allUnlocked(). */
export function isUnlocked(unlocked: string[], seriesId: string): boolean {
  return unlocked.includes("*") || unlocked.includes(seriesId);
}

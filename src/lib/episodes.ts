"use client";

// ============================================================
// Client-side glue for the v4.2 lock system.
//
// The story in the app + the Owner Room's changes (lock switches,
// added episodes) merge into ONE episode list that the reader sees.
// A reader's unlock counts when their DEVICE has a code unlock OR
// their ACCOUNT holds an Owner grant.
// ============================================================
import { useEffect } from "react";
import { useVibe, allUnlocked, type ExtraEpisodeMeta } from "@/lib/store";
import type { Series } from "@/content/types";

export type MergedEpisode = {
  n: number;
  title: string;
  minutes: number;
  hook: string;
  locked: boolean;
  extra: boolean; // true = added from the Owner Room (body served from the database)
  extraId?: number;
  staticPremium: boolean; // the lock state that shipped inside the app
};

/**
 * Kicks off the two background syncs once per session:
 *  • the Owner Room's lock switches + added episodes
 *  • the signed-in reader's account unlocks
 * Safe to call from several components — it dedupes itself.
 */
export function useEpisodeSync(): void {
  const loadEpisodeState = useVibe((s) => s.loadEpisodeState);
  const refreshMyUnlocks = useVibe((s) => s.refreshMyUnlocks);
  const profile = useVibe((s) => s.profile);

  useEffect(() => {
    void loadEpisodeState();
  }, [loadEpisodeState]);

  useEffect(() => {
    if (profile) void refreshMyUnlocks();
  }, [profile?.username]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Full episode list of a story with live lock states applied. */
export function useMergedEpisodes(s: Series | undefined): MergedEpisode[] {
  const extras = useVibe((st) => st.episodeState.extras[s?.id ?? ""]);
  const locks = useVibe((st) => st.episodeState.locks[s?.id ?? ""]);
  const staticEps: MergedEpisode[] = (s?.episodes ?? []).map((e) => {
    const override = locks?.[String(e.n)];
    const locked = override !== undefined ? override : !!e.premium;
    return {
      n: e.n,
      title: e.title,
      minutes: e.minutes,
      hook: e.hook,
      locked,
      extra: false,
      staticPremium: !!e.premium,
    };
  });

  const extraEps: MergedEpisode[] = (extras ?? []).map((e: ExtraEpisodeMeta) => {
    const override = locks?.[String(e.n)];
    const locked = override !== undefined ? override : e.locked;
    return {
      n: e.n,
      title: e.title,
      minutes: e.minutes,
      hook: e.hook,
      locked,
      extra: true,
      extraId: e.id,
      staticPremium: e.locked,
    };
  });

  return [...staticEps, ...extraEps].sort((a, b) => a.n - b.n);
}

/** Is this story open for the current reader? (device code OR account grant) */
export function useSeriesUnlocked(seriesId: string): boolean {
  const device = useVibe((s) => s.unlocked);
  const account = useVibe((s) => s.serverUnlocked);
  return allUnlocked(device, account, seriesId);
}

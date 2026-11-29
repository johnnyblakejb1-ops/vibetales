"use client";

// ============================================================
// The binge algorithm — client-side taste engine.
//
// Signals it eats (all anonymous, all local):
//   · WATCH TIME   — seconds actually watched per drama
//   · COMPLETIONS  — finished episodes / finished dramas (strongest "more
//                    like this" vote)
//   · SWIPES       — how fast the visitor bailed (strong "not this" vote)
//
// It keeps a taste vector over drama tropes. The feed ranks every
// candidate card against that vector, so by the time a drama ends the
// algorithm already knows which one to serve next. Nothing is sent
// anywhere except anonymous trope weights (no slugs of watched titles,
// no accounts, no cookies beyond localStorage).
// ============================================================

export type TropeWeights = Record<string, number>;

type DramaStat = { w: number; done: number; skips: number; last: number };

export type FeedState = {
  v: 1;
  bySlug: Record<string, DramaStat>;
  byTrope: TropeWeights;
};

const KEY = "vt_feed_v1";
const MAX_SLUGS = 400;

const EMPTY: FeedState = { v: 1, bySlug: {}, byTrope: {} };

export function feedLoad(): FeedState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...EMPTY, bySlug: {}, byTrope: {} };
    const parsed = JSON.parse(raw) as FeedState;
    if (parsed?.v !== 1 || typeof parsed.bySlug !== "object" || typeof parsed.byTrope !== "object") {
      return { ...EMPTY, bySlug: {}, byTrope: {} };
    }
    return parsed;
  } catch {
    return { ...EMPTY, bySlug: {}, byTrope: {} };
  }
}

function feedSave(state: FeedState) {
  try {
    // keep the ledger bounded — drop the oldest, least informative dramas
    const slugs = Object.keys(state.bySlug);
    if (slugs.length > MAX_SLUGS) {
      slugs
        .sort((a, b) => state.bySlug[a].last - state.bySlug[b].last)
        .slice(0, slugs.length - MAX_SLUGS)
        .forEach((s) => delete state.bySlug[s]);
    }
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // private mode — algorithm works in-memory only
  }
}

function bumpTrope(state: FeedState, tropes: string[], delta: number) {
  for (const t of tropes) {
    if (!t) continue;
    const next = (state.byTrope[t] ?? 0) + delta;
    state.byTrope[t] = Math.max(-30, Math.min(120, next));
  }
}

/** Watched some seconds of one episode. */
export function feedLogWatch(slug: string, tropes: string[], seconds: number) {
  const st = feedLoad();
  const stat = st.bySlug[slug] ?? { w: 0, done: 0, skips: 0, last: 0 };
  stat.w += Math.max(0, Math.round(seconds));
  stat.last = Date.now();
  st.bySlug[slug] = stat;
  bumpTrope(st, tropes, Math.min(seconds / 45, 3)); // ~+1 per 45s, capped
  feedSave(st);
}

/** An episode COMPLETED — the strongest taste vote. */
export function feedLogComplete(slug: string, tropes: string[], finishedDrama: boolean) {
  const st = feedLoad();
  const stat = st.bySlug[slug] ?? { w: 0, done: 0, skips: 0, last: 0 };
  stat.done += 1;
  stat.last = Date.now();
  st.bySlug[slug] = stat;
  bumpTrope(st, tropes, finishedDrama ? 14 : 5); // finale = "I want this vibe again"
  feedSave(st);
}

/** Swiped away. Dwell under 5s is a hard "not this". */
export function feedLogSkip(slug: string, tropes: string[], dwellSeconds: number) {
  const st = feedLoad();
  const stat = st.bySlug[slug] ?? { w: 0, done: 0, skips: 0, last: 0 };
  stat.skips += 1;
  stat.last = Date.now();
  st.bySlug[slug] = stat;
  bumpTrope(st, tropes, dwellSeconds < 5 ? -6 : -1.5);
  feedSave(st);
}

/** Top taste tropes for the queue request (anonymous). */
export function feedTopTropes(n = 6): TropeWeights {
  const st = feedLoad();
  const entries = Object.entries(st.byTrope).sort((a, b) => b[1] - a[1]).slice(0, n);
  return Object.fromEntries(entries);
}

/** Recently handled slugs — so the feed never repeats itself. */
export function feedSeenSlugs(limit = 120): string[] {
  const st = feedLoad();
  return Object.entries(st.bySlug)
    .sort((a, b) => b[1].last - a[1].last)
    .slice(0, limit)
    .map(([s]) => s);
}

export type RankableCard = { slug: string; trope?: string };

/**
 * Client-side rank of one candidate card against the taste vector.
 * Runs on every refill; the highest score becomes "what's next".
 */
export function feedRankCard(card: RankableCard, seenRecent: Set<string>): number {
  const st = feedLoad();
  let score = 0;
  if (card.trope) score += (st.byTrope[card.trope] ?? 0) * 2.2;
  const stat = st.bySlug[card.slug];
  if (stat) {
    // watched before: partly finished dramas get a completion nudge
    if (stat.done > 0) score += 8;
    if (stat.skips >= 2 && stat.done === 0) score -= 25; // it keeps getting skipped
    score += Math.min(stat.w / 60, 10); // invested seconds bias toward finishing
  }
  if (seenRecent.has(card.slug)) score -= 100; // hard demotion of repeats
  return score;
}

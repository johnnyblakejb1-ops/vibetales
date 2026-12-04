// VibeTales Tales — original binge serials loader.
// Data lives in src/data/serials/*.json (one file per serial, written for
// VibeTales by the VibeTales Desk). Add a file here and it ships everywhere.

import seat14b from "@/data/serials/seat-14b.json";
import midnightVendor from "@/data/serials/the-midnight-vendor.json";
import villageGroupChat from "@/data/serials/the-village-group-chat.json";
import ghostBalance from "@/data/serials/ghost-balance.json";
import lastDelivery from "@/data/serials/the-last-delivery.json";
import silentRoommate from "@/data/serials/the-silent-roommate.json";

export interface SerialEpisode {
  n: number;
  slug: string;
  title: string;
  /** one-line teaser of the hook this episode ends on */
  cliffhanger: string;
  paragraphs: string[];
  /** computed */
  words: number;
  minutes: number;
}

export interface Serial {
  slug: string;
  title: string;
  genre: string;
  tags: string[];
  status: string;
  blurb: string;
  hook: string;
  author: string;
  episodes: SerialEpisode[];
  /** computed totals */
  words: number;
  minutes: number;
}

const WORDS_PER_MINUTE = 220;

function hydrate(raw: unknown): Serial {
  const s = raw as Omit<Serial, "words" | "minutes">;
  const episodes = s.episodes.map((e) => {
    const words = e.paragraphs.reduce((acc, p) => acc + p.split(/\s+/).length, 0);
    return { ...e, words, minutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)) };
  });
  const words = episodes.reduce((acc, e) => acc + e.words, 0);
  return { ...s, episodes, words, minutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)) };
}

/** Display order on the shelf — the binge ladder. */
const ORDER = [
  "seat-14b",
  "the-midnight-vendor",
  "ghost-balance",
  "the-village-group-chat",
  "the-last-delivery",
  "the-silent-roommate",
];

const RAW = [seat14b, midnightVendor, villageGroupChat, ghostBalance, lastDelivery, silentRoommate];

export const serials: Serial[] = RAW.map(hydrate).sort(
  (a, b) => ORDER.indexOf(a.slug) - ORDER.indexOf(b.slug),
);

export const serialGenres: string[] = Array.from(new Set(serials.map((s) => s.genre)));

export function serialGenreCount(genre: string): number {
  return serials.filter((s) => s.genre === genre).length;
}

export function getSerial(slug: string): Serial | undefined {
  return serials.find((s) => s.slug === slug);
}

export function getEpisode(serialSlug: string, epSlug: string): SerialEpisode | undefined {
  const s = getSerial(serialSlug);
  return s?.episodes.find((e) => e.slug === epSlug);
}

export function episodeNeighbors(
  serialSlug: string,
  epSlug: string,
): { prev: SerialEpisode | null; next: SerialEpisode | null } {
  const s = getSerial(serialSlug);
  if (!s) return { prev: null, next: null };
  const i = s.episodes.findIndex((e) => e.slug === epSlug);
  if (i === -1) return { prev: null, next: null };
  return {
    prev: i > 0 ? s.episodes[i - 1] : null,
    next: i < s.episodes.length - 1 ? s.episodes[i + 1] : null,
  };
}

/** "1h 23m" style clock for card stats. */
export function clock(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

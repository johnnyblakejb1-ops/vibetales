// Alice's wonderland shelf — the sweet-tales loader.
// Data lives in src/data/tales.json (public-domain classics, hand-extracted
// from Project Gutenberg by Alice). Keep the two files in sync.

import raw from "@/data/tales.json";

export interface Tale {
  slug: string;
  title: string;
  author: string;
  minutes: number;
  blurb: string;
  tags: string[];
  source: string;
  sourceUrl: string;
  paragraphs: string[];
}

const data = raw as { updated: string; stories: Tale[] };

export const tales: Tale[] = data.stories;
export const talesUpdated = data.updated;

export function getTale(slug: string): Tale | undefined {
  return tales.find((t) => t.slug === slug);
}

export function taleNeighbors(slug: string): { prev: Tale | null; next: Tale | null } {
  const i = tales.findIndex((t) => t.slug === slug);
  if (i === -1) return { prev: null, next: null };
  return {
    prev: i > 0 ? tales[i - 1] : null,
    next: i < tales.length - 1 ? tales[i + 1] : null,
  };
}

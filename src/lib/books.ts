// The Library — free full-length public-domain books Alice hunted down.
// Light metadata only (shelf, counts, params). Full chapter text lives in
// src/data/books/<slug>.json and is read at build time by book-content.ts.

import raw from "@/data/books/index.json";

export interface BookMeta {
  slug: string;
  title: string;
  author: string;
  year: number;
  genre: string;
  tags: string[];
  blurb: string;
  lang: "en" | "fr";
  releasedOn?: string;
  words: number;
  minutes: number;
  chapterCount: number;
  mature?: boolean;
}

const data = raw as { updated: string; books: BookMeta[] };

export const books: BookMeta[] = data.books;
export const booksUpdated = data.updated;

export function getBookMeta(slug: string): BookMeta | undefined {
  return books.find((b) => b.slug === slug);
}

export function bookGenreCount(genre: string): number {
  return books.filter((b) => b.genre === genre).length;
}

export function bookNeighbors(slug: string): { prev: BookMeta | null; next: BookMeta | null } {
  const i = books.findIndex((b) => b.slug === slug);
  if (i === -1) return { prev: null, next: null };
  return {
    prev: i > 0 ? books[i - 1] : null,
    next: i < books.length - 1 ? books[i + 1] : null,
  };
}

/** "835 min" → "13h 55m" for whole books, "12 min" for chapters. */
export function fmtMinutes(mins: number): string {
  if (mins >= 90) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m ? `${h}h ${m}m` : `${h}h`;
  }
  return `${mins} min`;
}

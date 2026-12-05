// Server-side loader for full book text. Reads one JSON per book at build
// time — keeps the multi-MB chapter text out of every other page bundle.
// Server components only (fs reads); the shelf uses lib/books.ts instead.

import fs from "node:fs";
import path from "node:path";

export interface BookChapter {
  n: number;
  title: string;
  minutes: number;
  paragraphs: string[];
}

export interface BookFull {
  slug: string;
  title: string;
  author: string;
  year: number;
  genre: string;
  tags: string[];
  blurb: string;
  lang?: "en" | "fr";
  mature?: boolean;
  releasedOn?: string;
  words: number;
  minutes: number;
  source: string;
  sourceUrl: string;
  chapters: BookChapter[];
}

const DIR = path.join(process.cwd(), "src", "data", "books");

export function loadBook(slug: string): BookFull | null {
  if (!/^[a-z0-9-]+$/.test(slug)) return null; // path-safety
  try {
    const p = path.join(DIR, `${slug}.json`);
    return JSON.parse(fs.readFileSync(p, "utf8")) as BookFull;
  } catch {
    return null;
  }
}

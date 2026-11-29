// ============================================================
// VibeTales CINEMA — public-domain full movies.
// Every film here was machine-verified (playable h.264 MP4
// derivative + thumbnail) straight from the Internet Archive —
// the tools/ia_catalog.py GitHub Action keeps this catalog fresh
// and honest. Public domain = legal forever, no takedowns.
// ============================================================
import rawCatalog from "@/data/ia_movies.json";

export type Movie = {
  slug: string;
  identifier: string;
  title: string;
  year: number;
  genres: string[];
  runtimeMin: number | null;
  sizeMb: number;
  stream: string;
  thumb: string;
  desc: string;
};

const json = rawCatalog as Array<{
  identifier: string;
  title: string;
  year: number;
  genres: string[];
  runtime_min: number | null;
  size_mb: number;
  stream: string;
  thumb: string;
  desc: string;
}>;

/** "The Cabinet of Dr. Caligari" -> "the-cabinet-of-dr-caligari" */
function slugify(t: string): string {
  return t
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const movies: Movie[] = (() => {
  const seen = new Map<string, number>();
  const list = json
    .map((m) => ({
      slug: "", // filled below, collision-safe
      identifier: m.identifier,
      title: m.title,
      year: m.year,
      genres: m.genres ?? [],
      runtimeMin: m.runtime_min ?? null,
      sizeMb: m.size_mb ?? 0,
      stream: m.stream,
      thumb: m.thumb,
      desc: m.desc ?? "",
    }))
    .sort((a, b) => a.title.localeCompare(b.title));
  for (const m of list) {
    const base = slugify(m.title);
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    m.slug = n === 0 ? base : `${base}-${n + 1}`;
  }
  return list;
})();

export const movieBySlug = (slug: string): Movie | undefined =>
  movies.find((m) => m.slug === slug);

export const movieGenres = (): string[] => {
  const counts = new Map<string, number>();
  for (const m of movies) for (const g of m.genres) counts.set(g, (counts.get(g) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([g]) => g);
};

export const moviesByGenre = (genre: string): Movie[] =>
  genre ? movies.filter((m) => m.genres.includes(genre)) : movies;

/** Spotlight: the biggest classics first so the shelf never looks thin. */
const SPOTLIGHT = [
  "night-of-the-living-dead",
  "nosferatu",
  "the-cabinet-of-dr-caligari",
  "metropolis",
  "charade",
  "his-girl-friday",
  "detour",
  "the-lost-world",
];
export const spotlightMovies = (): Movie[] => {
  const picks = SPOTLIGHT.map(movieBySlug).filter(Boolean) as Movie[];
  return picks.length >= 3 ? picks : movies.slice(0, 8);
};

/** Films that share at least one genre, best-first. */
export const relatedMovies = (m: Movie, n = 8): Movie[] => {
  const scored = movies
    .filter((x) => x.slug !== m.slug)
    .map((x) => ({ x, hits: x.genres.filter((g) => m.genres.includes(g)).length }))
    .filter((r) => r.hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .map((r) => r.x);
  return (scored.length ? scored : movies.filter((x) => x.slug !== m.slug)).slice(0, n);
};

/* ---------- continue watching (device-local, like the fit pref) ---------- */

export type ResumeEntry = { slug: string; at: number; updated: number };

const RESUME_KEY = "vt_movie_resume_v1";
const POS_KEY = (slug: string) => `vt_movie_pos_${slug}`;

export function savedPosition(slug: string): number {
  if (typeof window === "undefined") return 0;
  const v = Number(localStorage.getItem(POS_KEY(slug)) ?? "0");
  return Number.isFinite(v) && v > 0 ? v : 0;
}

export function savePosition(slug: string, seconds: number, total: number): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(POS_KEY(slug), String(Math.floor(seconds)));
    if (seconds < 30 || (total > 0 && seconds > total - 45)) {
      dropResume(slug); // barely started or watched to the end
      return;
    }
    const list = readResume().filter((r) => r.slug !== slug);
    list.unshift({ slug, at: Math.floor(seconds), updated: Date.now() });
    localStorage.setItem(RESUME_KEY, JSON.stringify(list.slice(0, 12)));
  } catch {
    /* private mode */
  }
}

export function readResume(): ResumeEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = JSON.parse(localStorage.getItem(RESUME_KEY) ?? "[]");
    return Array.isArray(raw) ? raw.filter((r) => r && r.slug && typeof r.at === "number") : [];
  } catch {
    return [];
  }
}

export function dropResume(slug: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(POS_KEY(slug));
    localStorage.setItem(
      RESUME_KEY,
      JSON.stringify(readResume().filter((r) => r.slug !== slug)),
    );
  } catch {
    /* ignore */
  }
}

export const fmtClock = (s: number): string => {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}` : `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};

export const fmtRuntime = (min: number | null): string => {
  if (!min || min <= 0) return "";
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h > 0 ? `${h}h ${m ? `${m}m` : ""}`.trim() : `${m} min`;
};

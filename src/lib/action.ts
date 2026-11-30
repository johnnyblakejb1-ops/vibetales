// ============================================================
// VibeTales HOLLYWOOD & ACTION — full-length movies from licensed
// free-movie distributors (Popcornflix, FilmRise Movies, Shout!
// Studios). These are the same licensed AVOD services that run
// free-movie apps on Smart TVs: they upload complete films
// themselves, ad-supported. Every videoId was verified through
// YouTube's oEmbed API to belong to that channel AND allow
// embedding. Played through the official embed — visitors never
// leave. This is the legal replacement for piracy sites.
// ============================================================
import rawCatalog from "@/data/action.json";

export type ActionMovie = {
  videoId: string;
  title: string;
  cast: string;
  year: number | null;
  genre: string;
  studio: string;
  thumb: string;
};

const json = rawCatalog as Array<{
  videoId: string;
  title: string;
  genre: string;
  studio: string;
  author: string;
  thumb: string;
}>;

const GENRE_WORDS =
  /\b(action|crime|thriller|sci-? ?fi|science fiction|fantasy|comedy|drama|horror|mystery|adventure|western|cult|classic|supernatural|slasher|romance|romantic|martial arts|kung fu|basketball|sports|family|music|heist|spy|war|gangster)\b/i;

function clean(raw: string, fallbackGenre: string): { title: string; cast: string; year: number | null; genre: string } {
  let t = raw.trim();
  const yearM = t.match(/\b(19[6-9]\d|20\d\d)\b/);
  const year = yearM ? Number(yearM[0]) : null;
  // "TITLE | FULL MOVIE | Action, Crime | Ernie Hudson, Jeff Fahey | Train Thriller"
  const parts = t.split(/\s*\|\s*/).map((p) => p.trim()).filter(Boolean);
  const title = parts[0]?.replace(/\s*\((?:19[6-9]\d|20\d\d)\)\s*$/, "").trim() || raw;
  let cast = "";
  let genre = fallbackGenre;
  for (const p of parts.slice(1)) {
    if (/^full[- ]?movies?$/i.test(p)) continue;
    if (GENRE_WORDS.test(p)) {
      genre = p.replace(/\s{2,}/g, " ").trim();
      continue;
    }
    if (/,/.test(p) && p.length <= 90 && !cast) {
      cast = p.replace(/\s*\b(?:19[6-9]\d|20\d\d)\b.*$/, "").trim();
    }
  }
  return { title: title || raw, cast, year, genre };
}

function make(m: (typeof json)[number]): ActionMovie {
  const { title, cast, year, genre } = clean(m.title, m.genre);
  return {
    videoId: m.videoId,
    title,
    cast,
    year,
    genre,
    studio: m.studio,
    thumb: m.thumb,
  };
}

export const actionMovies: ActionMovie[] = (() => {
  const seen = new Set<string>();
  const list: ActionMovie[] = [];
  for (const m of json) {
    if (!m.videoId || seen.has(m.videoId)) continue;
    seen.add(m.videoId);
    list.push(make(m));
  }
  return list;
})();

export const actionGenres: Array<{ genre: string; items: ActionMovie[] }> = (() => {
  const map = new Map<string, ActionMovie[]>();
  for (const e of actionMovies) {
    if (!map.has(e.genre)) map.set(e.genre, []);
    map.get(e.genre)!.push(e);
  }
  return [...map.entries()].map(([genre, items]) => ({ genre, items }));
})();

export function actionById(id: string): ActionMovie | undefined {
  return actionMovies.find((m) => m.videoId === id);
}

export function moreFromGenre(m: ActionMovie, n = 10): ActionMovie[] {
  return actionMovies.filter((x) => x.genre === m.genre && x.videoId !== m.videoId).slice(0, n);
}

export function otherGenres(m: ActionMovie, n = 10): ActionMovie[] {
  const rest = actionMovies.filter((x) => x.genre !== m.genre);
  const byGenre = new Map<string, ActionMovie[]>();
  for (const e of rest) {
    if (!byGenre.has(e.genre)) byGenre.set(e.genre, []);
    byGenre.get(e.genre)!.push(e);
  }
  const rails = [...byGenre.values()];
  const out: ActionMovie[] = [];
  for (let i = 0; out.length < n; i++) {
    let pushed = false;
    for (const rail of rails) {
      if (rail[i]) {
        out.push(rail[i]);
        pushed = true;
        if (out.length >= n) break;
      }
    }
    if (!pushed) break;
  }
  return out;
}

// ============================================================
// Drama Series — the MOVIE feed.
// Each entry is a binge-able drama series made of video episodes.
//
// HOW TO USE REAL MOVIES:
// The current videoUrl values are stylish placeholder trailer clips
// that ship inside the app (/public/movies), so nothing ever breaks.
// When you have real drama videos:
//   1. Upload each video to a host that gives you a direct .mp4 link
//      (free Cloudinary account works well: upload → copy the URL),
//      or drop small .mp4 files straight into public/movies on GitHub.
//   2. Paste the link (or the file name, e.g. "/movies/my-ep1.mp4")
//      into the videoUrl below with the pencil-edit trick.
// Keep episodes in order (n: 1, 2, 3…) — the feed plays them in order.
// ============================================================

export type MovieEpisode = {
  n: number;
  title: string;
  hook: string; // one teasing line shown under the title
  videoUrl: string;
};

export type Movie = {
  id: string;
  title: string;
  tagline: string;
  gradient: string; // tailwind classes for the picker card
  episodes: MovieEpisode[];
};

export const movies: Movie[] = [
  {
    id: "chiefs-last-wish",
    title: "The Chief's Last Wish",
    tagline: "A dying chief, one will, and a family ready to fight.",
    gradient: "from-amber-600 to-rose-700",
    episodes: [
      { n: 1, title: "The Gathering", hook: "The village has one question — who did he choose?", videoUrl: "/movies/chiefs-ep1.mp4" },
      { n: 2, title: "The Secret Will", hook: "Everyone wants a signature.", videoUrl: "/movies/chiefs-ep2.mp4" },
    ],
  },
  {
    id: "buea-nights",
    title: "Buea Nights",
    tagline: "One phone. Two truths. The hill never sleeps.",
    gradient: "from-indigo-700 to-purple-700",
    episodes: [
      { n: 1, title: "Midnight Alert", hook: "The transfer landed at 11:47 p.m.", videoUrl: "/movies/buea-ep1.mp4" },
      { n: 2, title: "The Missing Girl", hook: "The hills keep quiet.", videoUrl: "/movies/buea-ep2.mp4" },
    ],
  },
  {
    id: "douala-lockdown",
    title: "Douala Lockdown",
    tagline: "Nobody crosses for free.",
    gradient: "from-emerald-600 to-teal-700",
    episodes: [
      { n: 1, title: "Roadblock", hook: "Thirty minutes to cross the city.", videoUrl: "/movies/douala-ep1.mp4" },
      { n: 2, title: "The Deal", hook: "Everyone at the bridge has a price.", videoUrl: "/movies/douala-ep2.mp4" },
    ],
  },
  {
    id: "mami-watas-debt",
    title: "Mami Wata's Debt",
    tagline: "The water always collects.",
    gradient: "from-rose-700 to-purple-800",
    episodes: [
      { n: 1, title: "The River Calls", hook: "She heard her name twice.", videoUrl: "/movies/mami-ep1.mp4" },
      { n: 2, title: "Seven Days", hook: "The river gave her seven days.", videoUrl: "/movies/mami-ep2.mp4" },
    ],
  },
];

export function getMovie(id: string): Movie | undefined {
  return dynamicMovies.find((m) => m.id === id) ?? movies.find((m) => m.id === id);
}

// ---- runtime registry -----------------------------------------------------
// Dramas added from the Owner Room (or approved from writers) are fetched
// from the database and registered here, so the whole feed — swipe,
// binge algorithm, series picker — treats them exactly like built-in ones.
const dynamicMovies: Movie[] = [];

/** Add (or refresh) database dramas at the front of the feed. */
export function registerMovies(list: Movie[]): void {
  for (const m of list) {
    const i = dynamicMovies.findIndex((d) => d.id === m.id);
    if (i >= 0) dynamicMovies[i] = m;
    else dynamicMovies.unshift(m);
  }
}

/** Everything playable right now — database dramas first, built-ins after. */
export function allMovies(): Movie[] {
  return [...dynamicMovies, ...movies];
}

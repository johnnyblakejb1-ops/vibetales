// ============================================================
// VibeTales genres — one small source of truth so browsing stays
// tidy. A genre is a name + a lucide icon key + Tailwind classes
// for chips and cards. Stories are mapped by id so the content
// files never need to change.
// ============================================================

export type Genre = {
  name: string;
  icon: "heart" | "search" | "zap" | "users" | "cap" | "feather";
  /** small filter chip */
  chip: string;
  chipActive: string;
  /** gradient for the big browse cards */
  card: string;
  blurb: string;
};

export const GENRES: Genre[] = [
  {
    name: "Romance",
    icon: "heart",
    chip: "border-rose-500/30 bg-rose-500/10 text-rose-400",
    chipActive: "border-rose-500 bg-rose-500 text-white",
    card: "from-rose-600 to-pink-800",
    blurb: "Love, desire and everything in between",
  },
  {
    name: "Mystery",
    icon: "search",
    chip: "border-violet-500/30 bg-violet-500/10 text-violet-400",
    chipActive: "border-violet-500 bg-violet-500 text-white",
    card: "from-violet-600 to-indigo-800",
    blurb: "Secrets that refuse to stay buried",
  },
  {
    name: "Thriller",
    icon: "zap",
    chip: "border-red-500/30 bg-red-500/10 text-red-400",
    chipActive: "border-red-500 bg-red-500 text-white",
    card: "from-red-600 to-orange-700",
    blurb: "Fast hearts. Danger close. Blink and you miss it",
  },
  {
    name: "Family",
    icon: "users",
    chip: "border-amber-500/30 bg-amber-500/10 text-amber-500",
    chipActive: "border-amber-500 bg-amber-500 text-black",
    card: "from-amber-600 to-yellow-700",
    blurb: "Wills, weddings, rivalries and home",
  },
  {
    name: "Campus",
    icon: "cap",
    chip: "border-sky-500/30 bg-sky-500/10 text-sky-400",
    chipActive: "border-sky-500 bg-sky-500 text-black",
    card: "from-sky-600 to-blue-800",
    blurb: "Hostels, lectures and trouble after lights-out",
  },
  {
    name: "Shorts",
    icon: "feather",
    chip: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
    chipActive: "border-emerald-500 bg-emerald-500 text-black",
    card: "from-emerald-600 to-teal-700",
    blurb: "Quick, gripping reads you finish in one sit",
  },
];

/** Which genres each story belongs to (mapped by id, stable). */
export const SERIES_GENRES: Record<string, string[]> = {
  "husbands-twin": ["Romance", "Thriller"],
  "papas-will": ["Family", "Mystery"],
  "hostel-12": ["Campus", "Mystery"],
  "ai-drama-shorts": ["Shorts"],
};

export function genresFor(seriesId: string): string[] {
  return SERIES_GENRES[seriesId] ?? [];
}

export function genreByName(name: string): Genre | undefined {
  return GENRES.find((g) => g.name === name);
}

export type Episode = {
  n: number; // episode number, 1-based
  title: string;
  minutes: number; // estimated reading time
  premium?: boolean; // locked behind diamond unlock
  hook: string; // one-line teaser / cliffhanger
  body: string; // full episode text, paragraphs separated by \n\n
};

export type Series = {
  id: string;
  title: string;
  tagline: string;
  category: "DRAMA" | "AI";
  tags: string[];
  gradient: string; // tailwind gradient classes for the cover
  icon: "flame" | "crown" | "door" | "sparkles";
  episodes: Episode[];
};

export type Joke = {
  id: string;
  setup: string;
  punchline: string;
  tag: string;
};

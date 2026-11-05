import type { Series, Joke } from "./types";
import { husbandsTwin } from "./series1";
import { papasWill } from "./series2";
import { hostel12 } from "./series3";
import { aiDramaShorts } from "./aiDrama";
import { jokes } from "./jokes";

export const series: Series[] = [husbandsTwin, papasWill, hostel12, aiDramaShorts];

export const dramaSeries: Series[] = series.filter((s) => s.category === "DRAMA");
export const aiSeries: Series[] = series.filter((s) => s.category === "AI");

export const allJokes: Joke[] = jokes;

export function getSeries(id: string): Series | undefined {
  return series.find((s) => s.id === id);
}

export function totalMinutes(s: Series): number {
  return s.episodes.reduce((acc, e) => acc + e.minutes, 0);
}

export function wordCountEstimate(s: Series): number {
  return s.episodes.reduce((acc, e) => acc + e.body.split(/\s+/).length, 0);
}

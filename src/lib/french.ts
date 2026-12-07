// ============================================================
// VibeTales FRENCH vault — Nollywood dubbed in French, from the
// studios' and established release channels' own French channels
// (Omoni Oboli's official French TV, FRANCONOLLY TV, FRENCHTV247,
// NOLLYCINÉ FRENCH, NollyFlixFrançais TV). Every videoId was
// oEmbed-verified to belong to that channel and allow embedding.
// Played through the official embed — visitors never leave.
// ============================================================
import rawCatalog from "@/data/french.json";
import {
  cleanYtTitle,
  dedupeMovies,
  groupByStudio,
  makeYtMovie,
  moreFrom,
  otherChannelsOf,
  type YtMovie,
} from "@/lib/yt-title";

export type FrMovie = YtMovie;

const json = rawCatalog as Array<{
  videoId: string;
  title: string;
  studio: string;
  author: string;
  thumb: string;
}>;

export const frenchMovies: FrMovie[] = dedupeMovies(
  json.filter((m) => !!m.videoId).map(makeYtMovie)
);

export const frenchChannels: Array<{ studio: string; items: FrMovie[] }> =
  groupByStudio(frenchMovies);

export function frenchById(id: string): FrMovie | undefined {
  return frenchMovies.find((m) => m.videoId === id);
}

export function moreFromChannelFr(m: FrMovie, n = 12): FrMovie[] {
  return moreFrom(frenchMovies, m, n) as FrMovie[];
}

export function otherChannelsFr(m: FrMovie, n = 12): FrMovie[] {
  return otherChannelsOf(frenchMovies, m, n) as FrMovie[];
}

// re-exported so watch pages can render cast lines identically
export { cleanYtTitle };

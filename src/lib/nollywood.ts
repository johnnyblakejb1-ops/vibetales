// ============================================================
// VibeTales NOLLYWOOD — full Nigerian movies from the industry's
// own YouTube release channels. This IS how Nollywood
// distributes: producers + authorized channels upload the
// complete films themselves, free, ad-supported.
// Every videoId was verified through YouTube's oEmbed API to
// belong to that channel AND allow embedding (premieres /
// embed-disabled uploads are excluded at build time).
// Played through the official embed — visitors never leave.
// ============================================================
import rawCatalog from "@/data/nollywood.json";
import {
  dedupeMovies,
  groupByStudio,
  makeYtMovie,
  moreFrom,
  otherChannelsOf,
  type YtMovie,
} from "@/lib/yt-title";

export type NollyMovie = YtMovie;

const json = rawCatalog as Array<{
  videoId: string;
  title: string;
  studio: string;
  author: string;
  thumb: string;
}>;

export const nollywood: NollyMovie[] = dedupeMovies(
  json.filter((m) => !!m.videoId).map(makeYtMovie)
);

export const nollywoodChannels: Array<{ studio: string; items: NollyMovie[] }> =
  groupByStudio(nollywood);

export function nollyById(id: string): NollyMovie | undefined {
  return nollywood.find((m) => m.videoId === id);
}

export function moreFromChannel(m: NollyMovie, n = 12): NollyMovie[] {
  return moreFrom(nollywood, m, n) as NollyMovie[];
}

export function otherChannels(m: NollyMovie, n = 12): NollyMovie[] {
  return otherChannelsOf(nollywood, m, n) as NollyMovie[];
}

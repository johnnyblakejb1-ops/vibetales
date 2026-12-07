// ============================================================
// VibeTales CAMEROON vault — the 237 scene. Full Cameroonian
// movies from the studios' and producers' own YouTube channels
// (CameroonCINEMA, ML PRODUCTION237, G-Classconnect TV, WOURI
// TV, MC PRODUCTION, CINAF, ESECK ONE WORLD, Johanssen Studios,
// B&D PRODUCTION 237). Romance is the headline genre — the page
// leads with a Top Romance rail built from title/cast keywords.
// Every videoId oEmbed-verified to its channel. Official embed.
// ============================================================
import rawCatalog from "@/data/cameroon.json";
import {
  dedupeMovies,
  groupByStudio,
  makeYtMovie,
  moreFrom,
  otherChannelsOf,
  type YtMovie,
} from "@/lib/yt-title";

export type CameroonMovie = YtMovie;

const json = rawCatalog as Array<{
  videoId: string;
  title: string;
  studio: string;
  author: string;
  thumb: string;
}>;

export const cameroonMovies: CameroonMovie[] = dedupeMovies(
  json.filter((m) => !!m.videoId).map(makeYtMovie)
);

export const cameroonChannels: Array<{ studio: string; items: CameroonMovie[] }> =
  groupByStudio(cameroonMovies);

export function cameroonById(id: string): CameroonMovie | undefined {
  return cameroonMovies.find((m) => m.videoId === id);
}

export function moreFromChannelCm(m: CameroonMovie, n = 12): CameroonMovie[] {
  return moreFrom(cameroonMovies, m, n) as CameroonMovie[];
}

export function otherChannelsCm(m: CameroonMovie, n = 12): CameroonMovie[] {
  return otherChannelsOf(cameroonMovies, m, n) as CameroonMovie[];
}

// ------------------------------------------------------------
// Top Romance — keyword rails over title + cast, English and
// French (the 237 scene shoots in both).
// ------------------------------------------------------------
const ROMANCE_RE =
  /love|romance|heart|wedding|bride|marriage|marry|affair|kiss|sweet|dating|desire|mistress|husband|wife|lover|amour|coeur|cœur|mariage|mari[eé]e|baiser|romantique|[eé]pouse|désir|passion/i;

export function cameroonRomance(): CameroonMovie[] {
  return cameroonMovies.filter(
    (m) => ROMANCE_RE.test(m.title) || ROMANCE_RE.test(m.cast)
  );
}

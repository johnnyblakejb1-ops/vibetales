// ============================================================
// VibeTales DRAMA SERIES — multi-episode shows from the same
// verified official channels ("Part 1 / Part 2" runs, seasons,
// complete seasons, actor collections). Playlists are curated
// by the channels themselves; every episode was oEmbed-verified
// to belong to that channel before entering the catalog.
// Official embed, played in-app — visitors never leave.
// ============================================================
import rawCatalog from "@/data/yt_series.json";

export type SeriesEpisode = {
  videoId: string;
  title: string;
  thumb: string;
};

export type Series = {
  playlistId: string;
  title: string;
  studio: string;
  thumb: string;
  episodes: SeriesEpisode[];
};

const json = rawCatalog as Array<{
  playlistId: string;
  title: string;
  studio: string;
  thumb: string;
  episodes: Array<{ videoId: string; title: string; thumb: string }>;
}>;

const STUDIO_LABELS: Record<string, string> = {
  ReelShort: "ReelShort",
  DramaBox: "DramaBox",
  "DramaBox EN": "DramaBox English",
  ShortMax: "ShortMax",
  GoodShort: "GoodShort",
  "Flash Drama": "Flash Drama · AI",
  "AI Drama Short": "AI Drama Short",
};

/** tidy playlist titles: strip promo noise, de-shout ALL-CAPS */
function cleanTitle(raw: string): string {
  let t = raw.trim();
  t = t.replace(/^(?:[\p{Extended_Pictographic}\u200d\ufe0f\s]|👇)+/u, "");
  t = t.replace(/\s*\((?:Full Movie|FULL MOVIE)\)\s*/gi, " ");
  t = t.replace(/\s*[|｜]\s*[^|｜]*(?:Nollywood|Nigerian|Movies|Nollywood Movies)[^|｜]*\s*(20\d\d)?\s*$/i, "");
  t = t.replace(/\s*(?:Latest|New)\s+20\d\d.*$/i, "");
  t = t.replace(/\s{2,}/g, " ").trim();
  if (t.length > 3 && t === t.toUpperCase()) {
    t = t
      .toLowerCase()
      .replace(/(^|[\s'"(\-])([a-z])/g, (_, p, c) => p + c.toUpperCase());
  }
  return t || raw;
}

function cleanEpTitle(raw: string): string {
  let t = raw.trim();
  t = t.replace(/\s*\((?:Full Movie|FULL MOVIE)\)\s*/gi, " ");
  t = t.replace(/\s{2,}/g, " ").trim();
  return t || raw;
}

export const series: Series[] = (() => {
  const seen = new Set<string>();
  const list: Series[] = [];
  for (const s of json) {
    if (!s.playlistId || seen.has(s.playlistId)) continue;
    seen.add(s.playlistId);
    if (!s.episodes || s.episodes.length < 2) continue;
    list.push({
      playlistId: s.playlistId,
      title: cleanTitle(s.title),
      studio: STUDIO_LABELS[s.studio] ?? s.studio,
      thumb: s.thumb,
      episodes: s.episodes.map((e) => ({ ...e, title: cleanEpTitle(e.title) })),
    });
  }
  return list;
})();

export function seriesById(id: string): Series | undefined {
  return series.find((s) => s.playlistId === id);
}

/** A mixed rail of other series for the watch page */
export function otherSeries(current: Series, n = 12): Series[] {
  return series.filter((s) => s.playlistId !== current.playlistId).slice(0, n);
}

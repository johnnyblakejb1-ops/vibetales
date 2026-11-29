// ============================================================
// VibeTales FREE EPISODES — full dramas straight from the
// studios' OWN official YouTube channels (DramaBox, ReelShort,
// ShortMax, GoodShort) plus the AI mini-drama producers' own
// channels (Flash Drama, AI Drama Short). Embedded with the
// official YouTube player, so this is 100% licensed: everyone
// here uploaded their own work, free, ad-supported on YouTube.
// Every video was machine-verified through YouTube's oEmbed API
// to genuinely belong to that channel — no re-uploads, no
// mirrors, no risk.
//
// The visitor presses play and never leaves VibeTales.
// ============================================================
import rawCatalog from "@/data/yt_dramas.json";
import aiCatalog from "@/data/ai_dramas.json";

export type Episode = {
  videoId: string;
  title: string;
  studio: string;
  thumb: string;
};

const json = [
  ...(rawCatalog as Array<{ videoId: string; title: string; studio: string; author: string; thumb: string }>),
  ...(aiCatalog as Array<{ videoId: string; title: string; studio: string; author: string; thumb: string }>),
];

/** Studio label shown in the UI ("DramaBox EN" -> "DramaBox English") */
export const STUDIO_NAMES: Record<string, string> = {
  ReelShort: "ReelShort",
  DramaBox: "DramaBox",
  "DramaBox EN": "DramaBox English",
  ShortMax: "ShortMax",
  GoodShort: "GoodShort",
  "Flash Drama": "Flash Drama · AI",
  "AI Drama Short": "AI Drama Short",
};

/** Strip channel-name suffixes + leading promo noise from raw titles */
function cleanTitle(raw: string, studio: string): string {
  let t = raw;
  // leading emoji runs / 【FULL】【NEW】 blocks / "FULL丨"
  t = t.replace(/^(?:[\p{Extended_Pictographic}\u200d\ufe0f\s]|【[^】]*】)+/u, "");
  t = t.replace(/^FULL[丨|]\s*/u, "");
  // trailing "| Studio ... " / "｜Studio ..." channel signatures
  const esc = studio.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  t = t.replace(new RegExp(`\\s*[|｜]\\s*[^|｜]*\\b${esc}\\b[^|｜]*$`, "iu"), "");
  return t.trim() || raw;
}

function makeEpisode(m: (typeof json)[number]): Episode {
  return {
    videoId: m.videoId,
    title: cleanTitle(m.title, STUDIO_NAMES[m.studio] ?? m.studio),
    studio: STUDIO_NAMES[m.studio] ?? m.studio,
    thumb: m.thumb,
  };
}

export const episodes: Episode[] = (() => {
  const seen = new Set<string>();
  const list: Episode[] = [];
  for (const m of json) {
    if (!m.videoId || seen.has(m.videoId)) continue;
    seen.add(m.videoId);
    list.push(makeEpisode(m));
  }
  return list;
})();

export const studios: Array<{ studio: string; items: Episode[] }> = (() => {
  const order: string[] = [];
  const map = new Map<string, Episode[]>();
  for (const e of episodes) {
    if (!map.has(e.studio)) {
      map.set(e.studio, []);
      order.push(e.studio);
    }
    map.get(e.studio)!.push(e);
  }
  return order.map((studio) => ({ studio, items: map.get(studio)! }));
})();

export function episodeById(id: string): Episode | undefined {
  return episodes.find((e) => e.videoId === id);
}

/** Other full episodes from the same studio, newest first */
export function moreFromStudio(ep: Episode, n = 12): Episode[] {
  return episodes.filter((e) => e.studio === ep.studio && e.videoId !== ep.videoId).slice(0, n);
}

/** A mixed rail of the other studios' freshest drops */
export function otherStudios(ep: Episode, n = 12): Episode[] {
  const rest = episodes.filter((e) => e.studio !== ep.studio);
  // round-robin across studios so the rail feels varied
  const byStudio = new Map<string, Episode[]>();
  for (const e of rest) {
    if (!byStudio.has(e.studio)) byStudio.set(e.studio, []);
    byStudio.get(e.studio)!.push(e);
  }
  const rails = [...byStudio.values()];
  const out: Episode[] = [];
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

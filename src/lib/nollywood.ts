// ============================================================
// VibeTales NOLLYWOOD — full Nigerian movies from the industry's
// own YouTube release channels (IBAKATV, Uche Nancy TV, Nolly
// Express TV, Glamour Nolly TV, APATATV+, Yorubaplus). This IS
// how Nollywood distributes: producers + authorized channels
// upload the complete films themselves, free, ad-supported.
// Every videoId was verified through YouTube's oEmbed API to
// belong to that channel AND allow embedding (premieres /
// embed-disabled uploads are excluded at build time).
// Played through the official embed — visitors never leave.
// ============================================================
import rawCatalog from "@/data/nollywood.json";

export type NollyMovie = {
  videoId: string;
  title: string;
  cast: string;
  year: number | null;
  studio: string;
  thumb: string;
};

const json = rawCatalog as Array<{
  videoId: string;
  title: string;
  studio: string;
  author: string;
  thumb: string;
}>;

function clean(raw: string): { title: string; cast: string; year: number | null } {
  let t = raw.trim();
  // year pill
  const yearM = t.match(/20\d\d/);
  const year = yearM ? Number(yearM[0]) : null;
  // channel signatures at the tail
  t = t.replace(/\s*[|｜]\s*[^|｜]*(?:Nollywood|Nigerian|Movies|TV)[^|｜]*$/i, "");
  // "(Full Movie)" noise
  t = t.replace(/\(?\s*full[- ]?movie\s*\)?\s*/gi, " ");
  // "TITLE - Cast, Cast Latest 2026 Romantic Movie" -> title + cast
  const dash = t.split(/\s+-\s+/);
  let title = t;
  let cast = "";
  if (dash.length >= 2 && dash[0].length >= 3 && dash[0].length <= 80) {
    title = dash[0];
    cast = dash
      .slice(1)
      .join(" - ")
      .replace(/\s*(?:latest|new)?\s*20\d\d.*$/i, "")
      .replace(/\s*(?:latest|nollywood|nigerian|yoruba|igbo|hausa|romantic|movie|cinema|drama|epic|full).*$/i, "")
      .trim();
  }
  // strip leftover year spam + trailing keywords
  title = title.replace(/\s*(?:latest|new)?\s*20\d\d.*$/i, "").trim();
  // tidy spacing + casing (all-caps Nollywood titles read like shouting)
  title = title.replace(/\s{2,}/g, " ").trim();
  if (title.length > 3 && title === title.toUpperCase()) {
    title = title
      .toLowerCase()
      .replace(/(^|[\s'"(\-])([a-z])/g, (_, p, c) => p + c.toUpperCase());
  }
  return { title: title || raw, cast, year };
}

function make(m: (typeof json)[number]): NollyMovie {
  const { title, cast, year } = clean(m.title);
  return {
    videoId: m.videoId,
    title,
    cast,
    year,
    studio: m.studio,
    thumb: m.thumb,
  };
}

export const nollywood: NollyMovie[] = (() => {
  const seen = new Set<string>();
  const list: NollyMovie[] = [];
  for (const m of json) {
    if (!m.videoId || seen.has(m.videoId)) continue;
    seen.add(m.videoId);
    list.push(make(m));
  }
  return list;
})();

export const nollywoodChannels: Array<{ studio: string; items: NollyMovie[] }> = (() => {
  const order: string[] = [];
  const map = new Map<string, NollyMovie[]>();
  for (const e of nollywood) {
    if (!map.has(e.studio)) {
      map.set(e.studio, []);
      order.push(e.studio);
    }
    map.get(e.studio)!.push(e);
  }
  return order.map((studio) => ({ studio, items: map.get(studio)! }));
})();

export function nollyById(id: string): NollyMovie | undefined {
  return nollywood.find((m) => m.videoId === id);
}

export function moreFromChannel(m: NollyMovie, n = 12): NollyMovie[] {
  return nollywood.filter((x) => x.studio === m.studio && x.videoId !== m.videoId).slice(0, n);
}

export function otherChannels(m: NollyMovie, n = 12): NollyMovie[] {
  const rest = nollywood.filter((x) => x.studio !== m.studio);
  const byChannel = new Map<string, NollyMovie[]>();
  for (const e of rest) {
    if (!byChannel.has(e.studio)) byChannel.set(e.studio, []);
    byChannel.get(e.studio)!.push(e);
  }
  const rails = [...byChannel.values()];
  const out: NollyMovie[] = [];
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

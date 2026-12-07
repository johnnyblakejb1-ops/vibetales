// ============================================================
// Shared YouTube full-movie title cleaner — used by every
// video vault (nollywood, french, cameroon). Turns raw YouTube
// upload titles into readable titles + cast + year pills.
// ============================================================

export type YtMovie = {
  videoId: string;
  title: string;
  cast: string;
  year: number | null;
  studio: string;
  thumb: string;
};

export function cleanYtTitle(raw: string): { title: string; cast: string; year: number | null } {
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

export function makeYtMovie(m: { videoId: string; title: string; studio: string; thumb: string }): YtMovie {
  const { title, cast, year } = cleanYtTitle(m.title);
  return {
    videoId: m.videoId,
    title,
    cast,
    year,
    studio: m.studio,
    thumb: m.thumb,
  };
}

export function dedupeMovies<T extends { videoId: string }>(list: T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const m of list) {
    if (!m.videoId || seen.has(m.videoId)) continue;
    seen.add(m.videoId);
    out.push(m);
  }
  return out;
}

export function groupByStudio<T extends { studio: string }>(list: T[]): Array<{ studio: string; items: T[] }> {
  const order: string[] = [];
  const map = new Map<string, T[]>();
  for (const e of list) {
    if (!map.has(e.studio)) {
      map.set(e.studio, []);
      order.push(e.studio);
    }
    map.get(e.studio)!.push(e);
  }
  return order.map((studio) => ({ studio, items: map.get(studio)! }));
}

export function moreFrom(list: Array<{ studio: string; videoId: string }>, m: { studio: string; videoId: string }, n = 12) {
  return list.filter((x) => x.studio === m.studio && x.videoId !== m.videoId).slice(0, n);
}

export function otherChannelsOf(list: Array<{ studio: string; videoId: string }>, m: { studio: string; videoId: string }, n = 12) {
  const rest = list.filter((x) => x.studio !== m.studio);
  const byChannel = new Map<string, Array<{ studio: string; videoId: string }>>();
  for (const e of rest) {
    if (!byChannel.has(e.studio)) byChannel.set(e.studio, []);
    byChannel.get(e.studio)!.push(e);
  }
  const rails = [...byChannel.values()];
  const out: Array<{ studio: string; videoId: string }> = [];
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

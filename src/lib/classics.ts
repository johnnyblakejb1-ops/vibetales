// ============================================================
// VibeTales OLD-SCHOOL CLASSICS — the vault Blake asked for:
// the witchcraft movies that kept people awake, the magic
// epics (Dragon Lord, Kingdom of Magic), and the legends —
// Kanayo O Kanayo, Pete & Yul Edochie, Mama G, Clem Ohameze,
// Aki & Pawpaw, Mr Ibu, Nkem Owoh, Gentle Jack, Regina
// Daniels, Isakaba, Shina Rambo.
// Every videoId was verified through YouTube's oEmbed API to
// belong to an established Nollywood channel (actors' own
// channels + the industry's classics distributors), AND to
// allow embedding. Played through the official embed.
// ============================================================
import rawCatalog from "@/data/classics.json";

export type ClassicMovie = {
  videoId: string;
  title: string;
  cast: string;
  year: number | null;
  group: string;
  studio: string;
  thumb: string;
};

const json = rawCatalog as Array<{
  videoId: string;
  title: string;
  group: string;
  studio: string;
  author: string;
  thumb: string;
}>;

function clean(raw: string): { title: string; cast: string; year: number | null } {
  let t = raw.trim();
  const yearM = t.match(/\b(19[6-9]\d|20\d\d)\b/);
  const year = yearM ? Number(yearM[0]) : null;
  t = t.replace(/#\w+/g, " ");
  t = t.replace(/\s*\b(?:latest|new|trending|full)?\s*(?:19[6-9]\d|20\d\d)\b.*$/i, " ");
  t = t.replace(/\s*[|｜]\s*[^|｜]*$/i, "");
  t = t.replace(/\(?\s*full[- ]?movies?\s*\)?\s*/gi, " ");
  t = t.replace(/\bclassic african movies?\b/gi, " ");
  t = t.replace(/\bnigerian (?:nollywood )?movies?\b/gi, " ");
  t = t.replace(/\bnollywood (?:epic )?(?:movie|film)s?\b/gi, " ");
  t = t.replace(/\bafrican movies?\b/gi, " ");
  t = t.replace(/\bno parts\s*\/?\s*no sequels?\b/gi, " ");
  t = t.replace(/\bby helen ukpabio\b/gi, " ");
  t = t.replace(/\s{2,}/g, " ").trim();
  let title = t;
  let cast = "";
  const dash = t.split(/\s+-\s+/);
  if (dash.length >= 2 && dash[0].length >= 3 && dash[0].length <= 60) {
    title = dash[0];
    cast = dash.slice(1).join(" - ").trim();
  }
  if (title.length > 3 && title === title.toUpperCase()) {
    title = title
      .toLowerCase()
      .replace(/(^|[\s'"(\-])([a-z])/g, (_, p, c) => p + c.toUpperCase());
  }
  return { title: title || raw, cast, year };
}

function make(m: (typeof json)[number]): ClassicMovie {
  const { title, cast, year } = clean(m.title);
  return {
    videoId: m.videoId,
    title,
    cast,
    year,
    group: m.group,
    studio: m.studio,
    thumb: m.thumb,
  };
}

const GROUP_ORDER = [
  "Witchcraft Classics",
  "Classic Horror",
  "Vampire Classics",
  "Ibube Mystics",
  "Kanayo O Kanayo",
  "Pete Edochie",
  "Yul Edochie",
  "Dragon Lord & Magic Epics",
  "Mama G · Patience Ozokwor",
  "Clem Ohameze",
  "Aki & Pawpaw",
  "Mr Ibu",
  "Nkem Owoh · Osuofia",
  "Gentle Jack",
  "Regina Daniels",
  "Isakaba",
  "Shina Rambo & Action",
  "Old-School Vault",
];

// the groups that make people scared to sleep — what plays in the
// Drama Series auto-feed (the TikTok-style swipe vault)
const WITCHY_GROUPS = new Set([
  "Witchcraft Classics",
  "Classic Horror",
  "Vampire Classics",
  "Ibube Mystics",
  "Dragon Lord & Magic Epics",
  "Old-School Vault",
]);

export function isWitchy(m: ClassicMovie): boolean {
  return WITCHY_GROUPS.has(m.group);
}

export const classics: ClassicMovie[] = (() => {
  const seen = new Set<string>();
  const list: ClassicMovie[] = [];
  for (const m of json) {
    if (!m.videoId || seen.has(m.videoId)) continue;
    seen.add(m.videoId);
    list.push(make(m));
  }
  return list;
})();

export const witchyClassics: ClassicMovie[] = classics.filter(isWitchy);

export const classicsGroups: Array<{ group: string; items: ClassicMovie[] }> = (() => {
  const map = new Map<string, ClassicMovie[]>();
  for (const e of classics) {
    if (!map.has(e.group)) map.set(e.group, []);
    map.get(e.group)!.push(e);
  }
  const known = GROUP_ORDER.filter((g) => map.has(g)).map((g) => ({
    group: g,
    items: map.get(g)!,
  }));
  const extra = [...map.keys()]
    .filter((g) => !GROUP_ORDER.includes(g))
    .map((g) => ({ group: g, items: map.get(g)! }));
  return [...known, ...extra];
})();

export function classicById(id: string): ClassicMovie | undefined {
  return classics.find((m) => m.videoId === id);
}

export function moreFromGroup(m: ClassicMovie, n = 10): ClassicMovie[] {
  return classics.filter((x) => x.group === m.group && x.videoId !== m.videoId).slice(0, n);
}

export function otherGroups(m: ClassicMovie, n = 10): ClassicMovie[] {
  const rest = classics.filter((x) => x.group !== m.group);
  const byGroup = new Map<string, ClassicMovie[]>();
  for (const e of rest) {
    if (!byGroup.has(e.group)) byGroup.set(e.group, []);
    byGroup.get(e.group)!.push(e);
  }
  const rails = [...byGroup.values()];
  const out: ClassicMovie[] = [];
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

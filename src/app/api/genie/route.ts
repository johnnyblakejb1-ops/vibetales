// ============================================================
// /api/genie — THE GENIE ENGINE (2050.15 · "the leg grew back")
//
// Three grails, one wish, always something granted:
//   1. VAULT  — ~1,300 verified titles already on VibeTales
//               (Hollywood & Action, Classics, Nollywood, Cinema
//               Classics, Complete Series). Instant, bundled data.
//   2. LIVE   — fresh full movies from the official free-movie
//               channels, found on YouTube at wish-time. Every hit
//               is re-verified through oEmbed: the uploader must be
//               one of the probe-licensed distributors / producer
//               channels. Same whitelist the daily harvester uses.
//   3. TRAIL  — for wishes living behind a pay wall (new studio
//               titles), the genie still grants something: the
//               official trailer (studio-verified via oEmbed) plus
//               a map of where it streams legally.
//
// The old scrape-the-piracy-site leg stays amputated forever — it
// was dead anyway (the target blocks serverless) and it put the
// whole domain at risk. This genie dances clean.
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { actionMovies } from "@/lib/action";
import { classics } from "@/lib/classics";
import { nollywood } from "@/lib/nollywood";
import { movies as archiveMovies } from "@/lib/movies";
import { series } from "@/lib/yt-series";

export type GenieHit = {
  kind: string;
  title: string;
  sub: string;
  year: number | null;
  thumb: string;
  href: string;
};

export type LiveHit = {
  videoId: string;
  title: string;
  author: string;
  thumb: string;
};

export type TrailHit = {
  trailer: LiveHit | null;
  where: string;
};

export type GeniePayload = {
  query: string;
  vault: GenieHit[];
  live: LiveHit[];
  trail: TrailHit | null;
  total: number;
};

// ------------------------------------------------------------
// VAULT INDEX (bundled, zero network)
// ------------------------------------------------------------
const GENIE_INDEX: GenieHit[] = (() => {
  const hits: GenieHit[] = [];
  const seen = new Set<string>();
  const push = (h: GenieHit) => {
    if (seen.has(h.href)) return;
    seen.add(h.href);
    hits.push(h);
  };

  for (const m of actionMovies) {
    push({
      kind: "Hollywood & Action",
      title: m.title,
      sub: [m.studio, m.cast].filter(Boolean).join(" · "),
      year: m.year,
      thumb: m.thumb,
      href: `/movies/a/${m.videoId}`,
    });
  }
  for (const m of classics) {
    push({
      kind: "Classics Vault",
      title: m.title,
      sub: [m.group, m.cast].filter(Boolean).join(" · "),
      year: m.year,
      thumb: m.thumb,
      href: `/classics/${m.videoId}`,
    });
  }
  for (const m of nollywood) {
    push({
      kind: "Nollywood",
      title: m.title,
      sub: [m.studio, m.cast].filter(Boolean).join(" · "),
      year: m.year,
      thumb: m.thumb,
      href: `/movies/n/${m.videoId}`,
    });
  }
  for (const m of archiveMovies) {
    push({
      kind: "Cinema Classics",
      title: m.title,
      sub: m.genres.join(", "),
      year: m.year ?? null,
      thumb: m.thumb,
      href: `/movies/${m.slug}`,
    });
  }
  for (const s of series) {
    push({
      kind: "Complete Series",
      title: s.title,
      sub: `${s.studio} · ${s.episodes.length} episodes`,
      year: null,
      thumb: s.thumb,
      href: `/series/${s.playlistId}`,
    });
  }
  return hits;
})();

const genieVaultSize = GENIE_INDEX.length;

// videoIds the vault already owns — live tier skips these
const VAULT_VIDEO_IDS: Set<string> = (() => {
  const s = new Set<string>();
  for (const h of GENIE_INDEX) {
    const last = h.href.split("/").pop();
    if (last && /^[A-Za-z0-9_-]{11}$/.test(last)) s.add(last);
  }
  return s;
})();

function scoreHit(q: string, hit: GenieHit): number {
  const t = hit.title.toLowerCase();
  const s = hit.sub.toLowerCase();
  let sc = 0;
  if (t === q) sc += 120;
  else if (t.startsWith(q)) sc += 90;
  else if (t.includes(q)) sc += 70;
  for (const tok of q.split(/\s+/)) {
    if (!tok) continue;
    if (t.includes(tok)) sc += 25;
    else if (s.includes(tok)) sc += 8;
  }
  return sc;
}

function searchVault(q: string): GenieHit[] {
  return GENIE_INDEX.map((hit) => ({ hit, sc: scoreHit(q, hit) }))
    .filter((x) => x.sc > 0)
    .sort((a, b) => b.sc - a.sc || a.hit.title.localeCompare(b.hit.title))
    .slice(0, 30)
    .map((x) => x.hit);
}

// ------------------------------------------------------------
// THE STRICT GATES — oEmbed author whitelists
// (identical to the daily harvester's; anything else is refused)
// ------------------------------------------------------------
const FULL_AUTHOR_KEYWORDS = [
  // licensed AVOD movie distributors
  "popcornflix", "filmrise", "maverick movies", "maverick entertainment",
  "umbrella entertainment", "bayview entertainment", "movie central",
  "asiancrush", "midnight pulp", "retrocrush", "film detective",
  "shout! studios", "shout studios", "vision films", "wu tang collection",
  // official Nollywood release channels
  "ibakatv", "apatatv", "yorubaplus", "uche nancy", "nolly express",
  "glamour nolly", "maurice sam", "nosarex",
  // official AI producers
  "flash drama", "ai drama short",
];

const TRAILER_AUTHOR_KEYWORDS = [
  "movieclips", "rotten tomatoes", "warner bros", "warnerbros",
  "universal pictures", "paramount pictures", "sony pictures",
  "walt disney animation studios", "disney animation", "pixar",
  "marvel entertainment", "20th century studios", "lionsgate movies",
  "mgm studios", "dreamworks", "illumination", "focus features",
  "disney", "netflix", "hbo",
];

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
const CONSENT =
  "CONSENT=YES+cb.20240101-00-p0.en+FX+100; SOCS=CAI";

// ------------------------------------------------------------
// YouTube innertube search (same family as the daily harvester)
// ------------------------------------------------------------
type IdHit = { videoId: string; title: string };

function collectVideoRenderers(node: unknown, out: IdHit[]) {
  if (Array.isArray(node)) {
    for (const n of node) collectVideoRenderers(n, out);
    return;
  }
  if (!node || typeof node !== "object") return;
  const o = node as Record<string, unknown>;
  const vr = o["videoRenderer"];
  if (vr && typeof vr === "object") {
    const v = vr as { videoId?: unknown; title?: { runs?: { text?: string }[] } };
    if (typeof v.videoId === "string") {
      const title = (v.title?.runs ?? []).map((r) => r.text ?? "").join("");
      out.push({ videoId: v.videoId, title });
    }
  }
  for (const val of Object.values(o)) collectVideoRenderers(val, out);
}

async function ytSearch(query: string): Promise<IdHit[]> {
  const res = await fetch(
    `https://www.youtube.com/youtubei/v1/search?key=INNERTUBE_API_KEY&hl=en`,
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "user-agent": UA,
        "accept-language": "en-US,en;q=0.9",
        cookie: CONSENT,
      },
      body: JSON.stringify({
        context: {
          client: {
            clientName: "WEB",
            clientVersion: "2.20240702.01.00",
            hl: "en",
            gl: "US",
          },
        },
        query,
      }),
      signal: AbortSignal.timeout(7000),
    },
  );
  if (!res.ok) return [];
  const data: unknown = await res.json();
  const out: IdHit[] = [];
  collectVideoRenderers(data, out);
  // dedupe, keep order
  const seen = new Set<string>();
  return out.filter((h) => {
    if (seen.has(h.videoId)) return false;
    seen.add(h.videoId);
    return true;
  });
}

async function oembed(videoId: string) {
  const res = await fetch(
    `https://www.youtube.com/oembed?url=${encodeURIComponent(
      `https://www.youtube.com/watch?v=${videoId}`,
    )}&format=json`,
    { headers: { "user-agent": UA }, signal: AbortSignal.timeout(7000) },
  );
  if (!res.ok) return null;
  try {
    const j = (await res.json()) as {
      author_name?: string;
      title?: string;
      thumbnail_url?: string;
    };
    if (!j.author_name) return null;
    return {
      author: j.author_name.toLowerCase(),
      title: j.title ?? "",
      thumb: j.thumbnail_url ?? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    };
  } catch {
    return null;
  }
}

// ------------------------------------------------------------
// GRAIL 2 — fresh FULL movies from the official channels
// (two query angles per wish, deduped, then author-gated)
// ------------------------------------------------------------
async function liveOfficial(q: string): Promise<LiveHit[]> {
  const [a, b] = await Promise.all([
    ytSearch(`${q} full movie`),
    ytSearch(`${q} free full movie`),
  ]);
  const seen = new Set<string>();
  const ids = [...a, ...b].filter((i) => {
    if (seen.has(i.videoId)) return false;
    seen.add(i.videoId);
    return true;
  });
  const candidates = ids
    .filter((i) => !VAULT_VIDEO_IDS.has(i.videoId))
    .slice(0, 18);

  const hits: LiveHit[] = [];
  const granted = new Set<string>();
  await Promise.all(
    candidates.map(async (c) => {
      const oe = await oembed(c.videoId);
      if (!oe) return;
      if (!FULL_AUTHOR_KEYWORDS.some((k) => oe.author.includes(k))) return;
      if (granted.has(c.videoId)) return;
      granted.add(c.videoId);
      hits.push({
        videoId: c.videoId,
        title: oe.title || c.title,
        author: oe.author,
        thumb: oe.thumb,
      });
    }),
  );
  return hits.slice(0, 6);
}

// ------------------------------------------------------------
// GRAIL 3 — official trailer + the map to legal streams
// ------------------------------------------------------------
async function trailFor(q: string): Promise<TrailHit> {
  const where = `https://www.justwatch.com/us/search?q=${encodeURIComponent(q)}`;
  try {
    const ids = await ytSearch(`${q} official trailer`);
    const candidates = ids.slice(0, 8);
    let trailer: LiveHit | null = null;
    await Promise.all(
      candidates.map(async (c) => {
        if (trailer) return;
        const oe = await oembed(c.videoId);
        if (!oe) return;
        if (!TRAILER_AUTHOR_KEYWORDS.some((k) => oe.author.includes(k))) return;
        if (!trailer) {
          trailer = {
            videoId: c.videoId,
            title: oe.title || `${q} trailer`,
            author: oe.author,
            thumb: oe.thumb,
          };
        }
      }),
    );
    return { trailer, where };
  } catch {
    return { trailer: null, where };
  }
}

// ------------------------------------------------------------
// Handler — vault is instant; deep grails run parallel + cached
// ------------------------------------------------------------
type Cached = { t: number; p: GeniePayload };
const cache = new Map<string, Cached>();
const TTL = 10 * 60 * 1000;

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const qRaw = (searchParams.get("q") || "").trim();
  const deep = searchParams.get("deep") === "1";
  const q = qRaw.toLowerCase();

  if (!qRaw || q.length < 2) {
    return NextResponse.json({
      query: qRaw,
      vault: [],
      live: [],
      trail: null,
      total: genieVaultSize,
    } satisfies GeniePayload);
  }

  const vault = searchVault(q);

  if (!deep) {
    // fast path — typing; bundled data only
    return NextResponse.json({
      query: qRaw,
      vault,
      live: [],
      trail: null,
      total: genieVaultSize,
    } satisfies GeniePayload);
  }

  const cached = cache.get(q);
  if (cached && Date.now() - cached.t < TTL) {
    return NextResponse.json({ ...cached.p, vault });
  }

  let live: LiveHit[] = [];
  let trail: TrailHit | null = null;
  try {
    const [liveRes, trailRes] = await Promise.allSettled([
      liveOfficial(qRaw),
      trailFor(qRaw),
    ]);
    if (liveRes.status === "fulfilled") live = liveRes.value;
    if (trailRes.status === "fulfilled") trail = trailRes.value;
  } catch {
    /* the genie stays graceful — vault still answered */
  }

  const payload: GeniePayload = { query: qRaw, vault, live, trail, total: genieVaultSize };
  if (cache.size > 300) cache.clear();
  cache.set(q, { t: Date.now(), p: payload });
  return NextResponse.json(payload);
}

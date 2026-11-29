// ============================================================
// VibeTales Short Dramas — the invisible upstream engine.
//
// A public drama catalog is aggregated server-side and every
// byte the visitor sees is served from VibeTales itself:
//   · catalog search / trending  -> scraped server-side
//   · covers                     -> proxied through /api/shorts/img
//   · HLS playlists              -> fetched + re-written so every
//     segment URL points back at /api/shorts/seg
// The visitor only ever talks to VibeTales. Upstream URLs are
// HMAC-signed so the proxy cannot be abused as an open relay.
//
// SERVER ONLY — never import this from a client component.
// ============================================================
import crypto from "node:crypto";

const DM_BASE = "https://dramamango.com";
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
const UPSTREAM_REFERER = DM_BASE + "/";
// Signing secret for proxy URLs (repo is private — acceptable threat model).
const SIGN_SECRET = "vt-shorts-relay-v1::9f31c4a7";
const PLAYLIST_RE = /\.m3u8(\?|#|$)/i;
const SEG_FORCE_TAG = /^#EXT-X-(KEY|SESSION-KEY|MAP|PART|PRELOAD-HINT)\b/i;

// ---------- tiny caches (per serverless instance) ----------
const TTL_MIRROR = 10 * 60 * 1000;
const TTL_DETAIL = 30 * 60 * 1000;
const TTL_PLAYLIST = 10 * 60 * 1000;
const TTL_LIST = 5 * 60 * 1000;

const cacheDetail = new Map<string, { data: ShortDramaDetail; ts: number }>();
const cacheMirror = new Map<string, { data: MirrorPick; ts: number }>();
const cachePlaylist = new Map<string, { data: string; ts: number }>();
const cacheList = new Map<string, { data: ShortCard[]; ts: number }>();

function cacheGet<T>(map: Map<string, { data: T; ts: number }>, key: string, ttl: number): T | null {
  const hit = map.get(key);
  if (!hit) return null;
  if (Date.now() - hit.ts > ttl) {
    map.delete(key);
    return null;
  }
  return hit.data;
}

// ---------- signed proxy URL builders ----------
function sign(url: string): string {
  return crypto.createHmac("sha256", SIGN_SECRET).update(url).digest("base64url").slice(0, 20);
}

function b64url(url: string): string {
  return Buffer.from(url, "utf8").toString("base64url");
}

/** Wrap an upstream HLS playlist in our re-writing proxy. */
export function playlistProxyUrl(url: string): string {
  return `/api/shorts/pl?u=${b64url(url)}&k=${sign(url)}`;
}

/** Wrap an upstream media segment / key / image in our raw proxy. */
function rawProxyUrl(url: string, kind: "seg" | "img"): string {
  return `/api/shorts/${kind}?u=${b64url(url)}&k=${sign(url)}`;
}

/** Verify a signed proxy request — blocks open-relay abuse. */
export function verifyProxySignature(url: string, k: string | null): boolean {
  if (!k) return false;
  const expected = sign(url);
  if (expected.length !== k.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(k));
}

/** Decode + sanity-check the upstream target of a signed proxy call. */
export function decodeUpstream(u: string): URL | null {
  let raw: string;
  try {
    raw = Buffer.from(u, "base64url").toString("utf8");
  } catch {
    return null;
  }
  return parseUpstreamUrl(raw);
}

/** Validate a plain upstream URL — https only, no private hosts, no loops. */
function parseUpstreamUrl(raw: string): URL | null {
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return null;
  }
  // Only https, no private hosts, never our own domain (loop protection).
  if (parsed.protocol !== "https:") return null;
  const host = parsed.hostname.toLowerCase();
  if (/^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host)) return null;
  if (host.endsWith(".vercel.app") || host.endsWith(".vibetales")) return null;
  return parsed;
}

// ---------- upstream fetch helpers ----------
async function fetchText(url: string, timeoutMs = 15000): Promise<string | null> {
  try {
    const res = await fetch(url, {
      headers: {
        "user-agent": UA,
        accept: "*/*",
        "accept-language": "en-US,en;q=0.9",
        referer: UPSTREAM_REFERER,
      },
      signal: AbortSignal.timeout(timeoutMs),
      cache: "no-store",
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

async function dmFetch(path: string, timeoutMs = 15000): Promise<string | null> {
  return fetchText(DM_BASE + path, timeoutMs);
}

/** Server-side media probe (used to validate a mirror before we trust it). */
export async function proxyMedia(
  upstreamUrl: string,
  range: string | null,
  timeoutMs = 30000,
): Promise<Response | null> {
  const parsed = parseUpstreamUrl(upstreamUrl);
  if (!parsed) return null;
  const headers: Record<string, string> = {
    "user-agent": UA,
    accept: "*/*",
    referer: UPSTREAM_REFERER,
  };
  if (range) headers.range = range;
  try {
    const res = await fetch(parsed.href, {
      headers,
      signal: AbortSignal.timeout(timeoutMs),
      cache: "no-store",
      redirect: "follow",
    });
    return res;
  } catch {
    return null;
  }
}

// ---------- catalog scraping ----------
export type ShortCard = {
  slug: string;
  id: string;
  title: string;
  eps?: number;
  cover: string; // proxied cover URL (starts with /api/shorts/img)
};

function decodeEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&#0?39;|&apos;|&x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .trim();
}

function coverProxy(id: string): string {
  return rawProxyUrl(`${DM_BASE}/c/${id}.webp`, "img");
}

/** Pull drama cards out of any DramaMango listing/search page. */
function parseCards(html: string): { slug: string; id: string; title: string }[] {
  const out: { slug: string; id: string; title: string }[] = [];
  const seen = new Set<string>();
  const re = /<a href="\/drama\/([^"#?]+)"[\s\S]{0,400}?<img[^>]*src="\/c\/(\d+)\.webp"[^>]*>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    const slug = m[1].replace(/\/+$/, "");
    if (seen.has(slug)) continue;
    seen.add(slug);
    const altMatch = /alt="([^"]*)"/.exec(m[0]);
    out.push({ slug, id: m[2], title: decodeEntities(altMatch ? altMatch[1] : slug) });
  }
  return out;
}

/** Live search suggestions (fast, JSON upstream, ~6 results). */
export async function shortsSuggest(q: string): Promise<ShortCard[]> {
  const key = `suggest:${q.toLowerCase()}`;
  const cached = cacheGet(cacheList, key, TTL_LIST);
  if (cached) return cached;
  const raw = await dmFetch(`/api/suggest?q=${encodeURIComponent(q)}`);
  if (!raw) return [];
  let rows: { t?: string; s?: string; c?: string; e?: number }[] = [];
  try {
    rows = JSON.parse(raw);
  } catch {
    return [];
  }
  const items = rows
    .filter((r) => r.s && r.c)
    .map((r) => ({
      slug: String(r.s),
      id: (String(r.c).match(/\/c\/(\d+)\.webp/) ?? [])[1] ?? "0",
      title: decodeEntities(String(r.t ?? r.s)),
      eps: typeof r.e === "number" ? r.e : undefined,
      cover: coverProxy((String(r.c).match(/\/c\/(\d+)\.webp/) ?? [])[1] ?? "0"),
    }));
  cacheList.set(key, { data: items, ts: Date.now() });
  return items;
}

/** Full search page scrape (up to ~48 results). */
export async function shortsSearch(q: string): Promise<ShortCard[]> {
  const key = `search:${q.toLowerCase()}`;
  const cached = cacheGet(cacheList, key, TTL_LIST);
  if (cached) return cached;
  const [html, suggest] = await Promise.all([dmFetch(`/search?q=${encodeURIComponent(q)}`), shortsSuggest(q)]);
  if (!html) return suggest;
  const epsBySlug = new Map(suggest.map((s) => [s.slug, s.eps]));
  const items = parseCards(html).map((c) => ({
    ...c,
    eps: epsBySlug.get(c.slug),
    cover: coverProxy(c.id),
  }));
  cacheList.set(key, { data: items, ts: Date.now() });
  return items;
}

/** Trending grid — the upstream homepage cards. */
export async function shortsTrending(): Promise<ShortCard[]> {
  const key = "trending";
  const cached = cacheGet(cacheList, key, TTL_LIST);
  if (cached) return cached;
  const html = await dmFetch("/");
  if (!html) return [];
  const items = parseCards(html)
    .slice(0, 24)
    .map((c) => ({ ...c, cover: coverProxy(c.id) }));
  cacheList.set(key, { data: items, ts: Date.now() });
  return items;
}

// ---------- drama detail + mirror resolution ----------
export type ShortEpisode = { n: number; src: string };
export type ShortDramaDetail = {
  slug: string;
  id: string;
  title: string;
  description: string;
  tags: string[];
  total: number;
  cover: string;
};
export type MirrorPick = { host: string; urls: string[]; healthy: boolean };

function parseDetailHtml(slug: string, html: string): ShortDramaDetail | null {
  // window.__DB = { page_type:"drama", pay:1, drama_id:5410, total:60 }
  let id = "";
  let total = 0;
  const dbMatch = /window\.__DB\s*=\s*(\{[^}]*\})/.exec(html);
  if (dbMatch) {
    try {
      const db = JSON.parse(dbMatch[1]) as { drama_id?: number; total?: number };
      if (db.drama_id) id = String(db.drama_id);
      if (db.total) total = db.total;
    } catch {
      // keep regex fallbacks below
    }
  }
  if (!id) {
    const poster = /\/c\/(\d+)\.webp/.exec(html);
    if (poster) id = poster[1];
  }
  if (!id) return null;

  // JSON-LD TVSeries block carries the clean title + description.
  let title = "";
  let description = "";
  const ldRe = /<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/g;
  let ld: RegExpExecArray | null;
  while ((ld = ldRe.exec(html))) {
    try {
      const obj = JSON.parse(ld[1]) as Record<string, unknown>;
      if (obj["@type"] === "TVSeries") {
        title = String(obj.name ?? "");
        description = String(obj.description ?? "");
        const noe = Number(obj.numberOfEpisodes ?? 0);
        if (noe > 0 && !total) total = noe;
        break;
      }
    } catch {
      // ignore malformed blocks
    }
  }
  if (!title) {
    const og = /<meta property="og:title" content="([^"]+)"/.exec(html);
    title = og ? decodeEntities(og[1]) : decodeEntities(slug);
  }

  const tags: string[] = [];
  const genreMatch = /"genre":\s*\[([^\]]*)\]/.exec(html);
  if (genreMatch) {
    try {
      const rawTags = JSON.parse(`[${genreMatch[1]}]`) as unknown[];
      for (const t of rawTags) if (typeof t === "string") tags.push(t);
    } catch {
      // genre tags are cosmetic — skip on failure
    }
  }

  return { slug, id, title, description, tags, total, cover: coverProxy(id) };
}

export async function shortsDetail(slug: string, force = false): Promise<ShortDramaDetail | null> {
  if (!force) {
    const cached = cacheGet(cacheDetail, slug, TTL_DETAIL);
    if (cached) return cached;
  }
  const html = await dmFetch(`/drama/${encodeURIComponent(slug)}`);
  if (!html) return null;
  const data = parseDetailHtml(slug, html);
  if (!data) return null;
  cacheDetail.set(slug, { data, ts: Date.now() });
  return data;
}

function resolveAgainstBase(url: string, base: string): string {
  try {
    return new URL(url, base).href;
  } catch {
    return url;
  }
}

/** Fetch the mirrors JSON and pick a mirror whose segment delivery verifiably works. */
export async function resolveMirror(id: string, force = false): Promise<MirrorPick | null> {
  if (!force) {
    const cached = cacheGet(cacheMirror, id, TTL_MIRROR);
    if (cached) return cached;
  }
  const raw = await dmFetch(`/api/eps/${encodeURIComponent(id)}`);
  if (!raw) return null;
  let mirrors: { host?: string; urls?: string[] }[] = [];
  try {
    mirrors = JSON.parse(raw);
  } catch {
    return null;
  }
  const candidates = mirrors
    .filter((m) => Array.isArray(m.urls) && m.urls.length > 0)
    .map((m) => ({
      host: String(m.host ?? "unknown"),
      urls: m.urls!.map((u) => resolveAgainstBase(String(u), `${DM_BASE}/`)),
    }));
  if (!candidates.length) return null;
  // Absolute-CDN mirrors stream reliably; self-hosted relative ones go last.
  candidates.sort((a, b) => {
    const aAbs = /^https:\/\//.test(a.urls[0]) ? 0 : 1;
    const bAbs = /^https:\/\//.test(b.urls[0]) ? 0 : 1;
    return aAbs - bAbs;
  });

  let bestEffort: MirrorPick | null = null;
  for (const cand of candidates.slice(0, 4)) {
    const pl = await fetchText(cand.urls[0], 12000);
    if (!pl || !pl.includes("#EXTM3U")) continue;
    if (!bestEffort) bestEffort = { host: cand.host, urls: cand.urls, healthy: false };
    // validate that the first SEGMENT actually downloads
    const firstSeg = pl
      .split(/\r?\n/)
      .map((l) => l.trim())
      .find((l) => l && !l.startsWith("#"));
    if (!firstSeg) continue;
    const segAbs = resolveAgainstBase(firstSeg, cand.urls[0]);
    const probe = await proxyMedia(segAbs, "bytes=0-2047", 10000);
    if (probe && (probe.status === 200 || probe.status === 206)) {
      try {
        await probe.body?.cancel();
      } catch {
        // body consumption is best-effort
      }
      const pick: MirrorPick = { host: cand.host, urls: cand.urls, healthy: true };
      cacheMirror.set(id, { data: pick, ts: Date.now() });
      return pick;
    }
  }
  if (bestEffort) cacheMirror.set(id, { data: bestEffort, ts: Date.now() });
  return bestEffort;
}

export async function shortsEpisodes(
  slug: string,
  force = false,
): Promise<{ drama: ShortDramaDetail; mirror: MirrorPick; episodes: ShortEpisode[] } | null> {
  const drama = await shortsDetail(slug, force);
  if (!drama) return null;
  const mirror = await resolveMirror(drama.id, force);
  if (!mirror) return null;
  const count = drama.total > 0 ? Math.min(drama.total, mirror.urls.length) : mirror.urls.length;
  const episodes: ShortEpisode[] = [];
  for (let i = 0; i < count; i++) {
    episodes.push({ n: i + 1, src: playlistProxyUrl(mirror.urls[i]) });
  }
  return { drama, mirror, episodes };
}

// ---------- playlist rewriting (the "person never knows" part) ----------
async function rewritePlaylist(upstreamUrl: string, depth = 0): Promise<string | null> {
  const cached = cacheGet(cachePlaylist, upstreamUrl, TTL_PLAYLIST);
  if (cached) return cached;
  const body = await fetchText(upstreamUrl, 15000);
  if (!body || !body.includes("#EXTM3U")) return null;
  if (depth > 3) return null;

  const wrap = (abs: string, forceSeg: boolean) =>
    forceSeg || !PLAYLIST_RE.test(abs) ? rawProxyUrl(abs, "seg") : playlistProxyUrl(abs);

  const out: string[] = [];
  for (const rawLine of body.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) {
      out.push("");
      continue;
    }
    if (line.startsWith("#")) {
      const forceSeg = SEG_FORCE_TAG.test(line);
      out.push(line.replace(/URI="([^"]+)"/g, (_m, uri: string) => {
        const abs = resolveAgainstBase(uri, upstreamUrl);
        return `URI="${wrap(abs, forceSeg)}"`;
      }));
      continue;
    }
    const abs = resolveAgainstBase(line, upstreamUrl);
    out.push(wrap(abs, false));
  }
  const result = out.join("\n");
  cachePlaylist.set(upstreamUrl, { data: result, ts: Date.now() });
  return result;
}

export async function rewrittenPlaylistForUpstream(upstreamUrl: string): Promise<string | null> {
  const parsed = decodeUpstream(upstreamUrl);
  if (!parsed) return null;
  return rewritePlaylist(parsed.href);
}

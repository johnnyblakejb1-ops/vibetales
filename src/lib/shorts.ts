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
const cacheObj = new Map<string, { data: unknown; ts: number }>();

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
export type VideoCodec = "h264" | "hevc" | "unknown";
export type MirrorPick = { host: string; urls: string[]; healthy: boolean; codec: VideoCodec };

function firstNonCommentLine(body: string): string | null {
  for (const line of body.split(/\r?\n/)) {
    const t = line.trim();
    if (t && !t.startsWith("#")) return t;
  }
  return null;
}

/** Codec declared by a master playlist's CODECS attributes (free — no segment fetch). */
function parseMasterCodecs(body: string): VideoCodec {
  let sawHevc = false;
  let sawAvc = false;
  const re = /CODECS="([^"]+)"/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(body))) {
    const c = m[1].toLowerCase();
    if (c.includes("avc1") || c.includes("avc3")) sawAvc = true;
    if (c.includes("hvc1") || c.includes("hev1")) sawHevc = true;
  }
  if (sawAvc) return "h264"; // one H.264 variant is enough for every browser
  if (sawHevc) return "hevc";
  return "unknown";
}

/**
 * Parse an MPEG-TS snippet for the PMT and report the video codec.
 * stream_type 0x1b = H.264/AVC, 0x24 = H.265/HEVC — anything else we
 * cannot name stays "unknown". Works on the first ~64 KB of a segment.
 */
function codecFromTsBytes(buf: Uint8Array): VideoCodec {
  try {
    const pmtPids = new Set<number>();
    // pass 1 — PAT (PID 0) gives us the program-map PID
    for (let off = 0; off + 188 <= buf.length; off += 188) {
      if (buf[off] !== 0x47) continue; // not a sync byte
      const b1 = buf[off + 1];
      const pid = ((b1 & 0x1f) << 8) | buf[off + 2];
      if (pid !== 0) continue;
      let p = off + 4;
      const afc = (buf[off + 3] >> 4) & 0x3;
      if (afc === 0 || afc === 2) continue; // no payload
      if (afc === 3) p += 1 + buf[p]; // skip adaptation field
      if (!(b1 & 0x40)) continue; // want payload_unit_start_indicator
      p += 1 + buf[p]; // pointer_field
      if (buf[p] !== 0x00) continue; // not a PAT
      const sectionLen = ((buf[p + 1] & 0x0f) << 8) | buf[p + 2];
      // program entries end before the 4-byte CRC
      const entriesEnd = Math.min(p + 3 + sectionLen - 4, off + 188);
      for (let q = p + 8; q + 4 <= entriesEnd; q += 4) {
        const progPid = ((buf[q + 2] & 0x1f) << 8) | buf[q + 3];
        if (progPid !== 0) pmtPids.add(progPid);
      }
      break;
    }
    if (!pmtPids.size) return "unknown";
    // pass 2 — PMT stream types
    let sawHevc = false;
    for (let off = 0; off + 188 <= buf.length; off += 188) {
      if (buf[off] !== 0x47) continue;
      const b1 = buf[off + 1];
      const pid = ((b1 & 0x1f) << 8) | buf[off + 2];
      if (!pmtPids.has(pid)) continue;
      let p = off + 4;
      const afc = (buf[off + 3] >> 4) & 0x3;
      if (afc === 0 || afc === 2) continue;
      if (afc === 3) p += 1 + buf[p];
      if (!(b1 & 0x40)) continue;
      p += 1 + buf[p]; // pointer_field
      if (buf[p] !== 0x02) continue; // not a PMT
      const sectionLen = ((buf[p + 1] & 0x0f) << 8) | buf[p + 2];
      const progInfoLen = ((buf[p + 10] & 0x0f) << 8) | buf[p + 11];
      let q = p + 12 + progInfoLen;
      const end = Math.min(p + 3 + sectionLen - 4, off + 188);
      while (q + 5 <= end) {
        const streamType = buf[q];
        const esLen = ((buf[q + 3] & 0x0f) << 8) | buf[q + 4];
        if (streamType === 0x1b) return "h264"; // AVC video — universally playable
        if (streamType === 0x24) sawHevc = true;
        q += 5 + esLen;
      }
    }
    return sawHevc ? "hevc" : "unknown";
  } catch {
    return "unknown";
  }
}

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
  let hevcHealthy: MirrorPick | null = null;
  for (const cand of candidates.slice(0, 4)) {
    const pl = await fetchText(cand.urls[0], 12000);
    if (!pl || !pl.includes("#EXTM3U")) continue;
    if (!bestEffort) bestEffort = { host: cand.host, urls: cand.urls, healthy: false, codec: "unknown" };

    // codec from the master playlist when declared (no extra fetch)
    let codec = parseMasterCodecs(pl);
    let segAbs = "";
    if (pl.includes("#EXT-X-STREAM-INF")) {
      // master playlist — health-check the first variant's first segment
      const variant = firstNonCommentLine(pl);
      if (variant) {
        const varAbs = resolveAgainstBase(variant, cand.urls[0]);
        const varPl = await fetchText(varAbs, 12000);
        if (varPl?.includes("#EXTM3U")) {
          if (codec === "unknown") codec = parseMasterCodecs(varPl);
          const seg = firstNonCommentLine(varPl);
          if (seg) segAbs = resolveAgainstBase(seg, varAbs);
        }
      }
    } else {
      const seg = firstNonCommentLine(pl);
      if (seg) segAbs = resolveAgainstBase(seg, cand.urls[0]);
    }
    if (!segAbs) continue;

    // validate that the first SEGMENT actually downloads — and sniff its codec
    const probe = await proxyMedia(segAbs, "bytes=0-65535", 10000);
    if (probe && (probe.status === 200 || probe.status === 206)) {
      if (codec === "unknown" && !pl.includes("#EXT-X-STREAM-INF")) {
        try {
          const head = new Uint8Array(await probe.arrayBuffer());
          codec = codecFromTsBytes(head);
        } catch {
          // codec sniffing is best-effort
        }
      } else {
        try {
          await probe.body?.cancel();
        } catch {
          // body consumption is best-effort
        }
      }
      if (codec === "hevc") {
        // playable only where the device decodes HEVC — keep as fallback,
        // keep looking for an H.264 mirror every browser can handle
        hevcHealthy = { host: cand.host, urls: cand.urls, healthy: true, codec: "hevc" };
        continue;
      }
      const pick: MirrorPick = { host: cand.host, urls: cand.urls, healthy: true, codec: codec === "h264" ? "h264" : "unknown" };
      cacheMirror.set(id, { data: pick, ts: Date.now() });
      return pick;
    }
  }
  const fallback = hevcHealthy ?? bestEffort;
  if (fallback) cacheMirror.set(id, { data: fallback, ts: Date.now() });
  return fallback;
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

// ---------- full catalog + trope browsing (the "more dramas" engine) ----------
// The upstream exposes the whole 4,500+ catalog through paginated trope
// shelves (/trope/<slug>, /trope/<slug>/2, …, 48 cards per page, each card
// carrying cover id + title + slug) and a /new shelf. We mirror that
// pagination 1:1 server-side, so the visitor can page through EVERYTHING.

export type TropeInfo = { slug: string; label: string };

export type TaggedCard = ShortCard & { trope?: string; tropeLabel?: string; hint?: number };

function humanizeTrope(slug: string): string {
  return slug
    .split("-")
    .map((w) => (w.length <= 2 ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ")
    .trim();
}

const TROPE_LIST_TTL = 6 * 60 * 60 * 1000;
let tropeListCache: { data: string[]; ts: number } | null = null;

/** Every trope shelf slug, straight from the upstream sitemap (cached 6h). */
export async function shortsTropeSlugs(): Promise<string[]> {
  if (tropeListCache && Date.now() - tropeListCache.ts < TROPE_LIST_TTL) return tropeListCache.data;
  const xml = await fetchText(`${DM_BASE}/sitemap-pages.xml`, 15000);
  if (!xml) return tropeListCache?.data ?? [];
  const slugs: string[] = [];
  const seen = new Set<string>();
  const re = /<loc>https:\/\/dramamango\.com\/trope\/([a-z0-9-]+)\/?<\/loc>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml))) {
    const slug = m[1];
    if (seen.has(slug)) continue;
    seen.add(slug);
    slugs.push(slug);
  }
  if (slugs.length) tropeListCache = { data: slugs, ts: Date.now() };
  return slugs;
}

export async function shortsTropes(): Promise<TropeInfo[]> {
  const slugs = await shortsTropeSlugs();
  return slugs.map((slug) => ({ slug, label: humanizeTrope(slug) }));
}

const H1_RE = /<h1[^>]*>([\s\S]*?)<\/h1>/i;

/** One trope shelf page — up to 48 cards with covers, cached 30 min. */
export async function shortsTropeCards(
  trope: string,
  page = 1,
): Promise<{ label: string; items: TaggedCard[] } | null> {
  const clean = trope.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 60);
  if (!clean) return null;
  const pageNo = Math.min(Math.max(1, page), 400);
  const key = `trope:${clean}#${pageNo}`;
  const cached = cacheGet(cacheObj, key, TTL_LIST * 6);
  if (cached) return cached as { label: string; items: TaggedCard[] };
  const path = pageNo > 1 ? `/trope/${clean}/${pageNo}` : `/trope/${clean}`;
  const html = await dmFetch(path);
  if (!html) return null;
  const labelRaw = H1_RE.exec(html);
  const label = labelRaw
    ? decodeEntities(labelRaw[1].replace(/<[^>]*>/g, "")).replace(/\s*short\s+dramas\s*$/i, "").trim()
    : humanizeTrope(clean);
  const items = parseCards(html).map((c) => ({
    ...c,
    cover: coverProxy(c.id),
    trope: clean,
    tropeLabel: label,
  }));
  const out = { label, items };
  cacheObj.set(key, { data: out, ts: Date.now() });
  return out;
}

/** The /new shelf — freshest additions, cached 30 min. */
export async function shortsNewCards(): Promise<TaggedCard[]> {
  const key = "new";
  const cached = cacheGet(cacheList, key, TTL_LIST * 6);
  if (cached) return cached as TaggedCard[];
  const html = await dmFetch("/new");
  if (!html) return [];
  const items = parseCards(html).map((c) => ({ ...c, cover: coverProxy(c.id) }));
  cacheList.set(key, { data: items, ts: Date.now() });
  return items;
}

/**
 * Candidate pool for the binge feed. Weighted trope shelves (the visitor's
 * taste) + fresh shelves + the trending board, merged and de-duplicated.
 * Purely server-side sourcing — the ranking itself happens on the client
 * from its own signals, upstream never learns anything about our visitors.
 */
export async function shortsFeedPool(
  weights: Record<string, number>,
  pick: () => number,
  seenCount = 0,
): Promise<TaggedCard[]> {
  const slugs = await shortsTropeSlugs();
  const weighted = Object.entries(weights)
    .filter(([s]) => slugs.includes(s))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([s]) => s);
  const diversity = slugs
    .filter((s) => !weighted.includes(s))
    .sort(() => pick() - 0.5)
    .slice(0, 6);
  const shelves = [...weighted, ...diversity];

  // heavy watchers get page 2 of their top shelves too — the feed
  // keeps digging instead of serving the same head of the catalog
  const deep = seenCount > 60;
  const [trending, fresh, ...tropePages] = await Promise.all([
    shortsTrending(),
    shortsNewCards(),
    ...shelves.map((s) => shortsTropeCards(s, 1)),
    ...(deep ? weighted.slice(0, 2).map((s) => shortsTropeCards(s, 2)) : []),
  ]);

  const pool: TaggedCard[] = [];
  const seenSlug = new Set<string>();
  const push = (c: TaggedCard) => {
    if (seenSlug.has(c.slug)) return;
    seenSlug.add(c.slug);
    pool.push({ ...c });
  };
  for (const t of tropePages) if (t) for (const c of t.items) push(c);
  for (const c of fresh) push(c);
  for (const c of trending) push(c);
  return pool;
}

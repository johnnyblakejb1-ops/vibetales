// ============================================================
// VibeBrain — the shop's learning engine (first-party, local).
// Watches how the owner's visitors move through the site: what
// pages they view and for how long, what they click, what they
// search, which products pull them, and how they react to the
// ad teasers (click = pull, fast-dismiss = push away).
// Everything decays with a ~3-day half-life so the brain tracks
// what the person is into NOW, not what they clicked last month.
// It also runs the coupon engine: coupons unlock from purchase
// counts and browsing depth, and are redeemable at checkout.
// All state stays in the visitor's localStorage — no tracking
// leaves the browser.
// ============================================================
import { ACT4_PRODUCTS, SUPPLIERS, type Act4Product, type DeliveryZone } from "@/config/act4";
import { haversine } from "@/lib/act4-delivery";

const KEY = "vibe_brain_v1";
const DAY = 86400000;
const HALF_LIFE_DAYS = 3;

export type Coupon = {
  code: string;
  pct: number;
  label: string;
  unlockedAt: number;
  used: boolean;
};

type BrainState = {
  v: 1;
  events: number;
  cat: Record<string, number>;
  supplier: Record<string, number>;
  words: Record<string, number>;
  style: Record<string, number>;
  reads: number;
  watchs: number;
  clickedPriceSum: number;
  clickedPriceN: number;
  fastDismisses: number;
  slowDismisses: number;
  seen: Record<string, number>;
  lastSeenAt: Record<string, number>;
  lastRoute: string;
  purchases: number;
  spentTotal: number;
  coupons: Coupon[];
  lastAdAt: number;
  adFatigue: number;
  quiet: boolean;
  lastDecayAt: number;
};

function blank(): BrainState {
  return {
    v: 1, events: 0, cat: {}, supplier: {}, words: {}, style: {}, reads: 0, watchs: 0,
    clickedPriceSum: 0, clickedPriceN: 0,
    fastDismisses: 0, slowDismisses: 0,
    seen: {}, lastSeenAt: {}, lastRoute: "",
    purchases: 0, spentTotal: 0, coupons: [],
    lastAdAt: 0, adFatigue: 0, quiet: false,
    lastDecayAt: Date.now(),
  };
}

function load(): BrainState {
  if (typeof window === "undefined") return blank();
  try {
    const raw = localStorage.getItem(KEY);
    const s = raw ? { ...blank(), ...JSON.parse(raw) } : blank();
    // lazy decay — half-life 3 days
    const now = Date.now();
    const days = Math.max(0, (now - (s.lastDecayAt || now)) / DAY);
    if (days > 0.5) {
      const f = Math.pow(0.5, days / HALF_LIFE_DAYS);
      for (const k of Object.keys(s.cat)) s.cat[k] *= f;
      for (const k of Object.keys(s.supplier)) s.supplier[k] *= f;
      for (const k of Object.keys(s.words)) s.words[k] *= f;
      for (const k of Object.keys(s.style)) s.style[k] *= f;
      s.lastDecayAt = now;
      save(s);
    }
    return s;
  } catch {
    return blank();
  }
}

function save(s: BrainState) {
  if (typeof window === "undefined") return;
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {}
}

function bump(map: Record<string, number>, key: string, amt: number) {
  map[key] = (map[key] || 0) + amt;
}

function learnWords(s: BrainState, text: string, amt = 1) {
  const stop = new Set(["the", "and", "for", "with", "you", "your", "our", "all", "shop", "store", "vibetales", "https", "com", "www"]);
  for (const w of text.toLowerCase().split(/[^a-zà-ÿ0-9]+/)) {
    if (w.length >= 3 && !stop.has(w)) bump(s.words, w, amt);
  }
}

/* ── the style dictionary: what a person reads tells us how they dress ──
   Genres, trope tags and story titles are mapped to dressing styles.
   The brain studies the stories first — fashion ads stay silent until
   the reader's style profile has matured. */
const STYLE_MAP: Record<string, string[]> = {
  // genres (genres.ts + movie genres)
  "romance": ["romantic", "chic"], "mystery": ["sleek", "classic"], "thriller": ["streetwear", "bold"],
  "family": ["classic", "modest"], "campus": ["casual", "youthful"], "fantasy": ["boho", "dramatic"],
  "horror": ["dark", "edgy"], "comedy": ["casual", "colorful"], "drama": ["chic", "classic"],
  "action": ["athletic", "streetwear"], "adventure": ["athletic", "bold"], "crime": ["streetwear", "dark"],
  "suspense": ["sleek", "dark"], "historical": ["regal", "classic"], "western": ["earthy", "bold"],
  "sci-fi": ["futuristic", "sleek"], "documentary": ["classic", "casual"], "musical": ["colorful", "dramatic"],
  // trope tags & title words (tales.ts tags, serials.ts, shorts)
  "billionaire": ["luxe", "classy"], "ceo": ["classy", "formal"], "office": ["formal", "classy"],
  "royal": ["regal", "elegant"], "palace": ["regal", "elegant"], "prince": ["regal", "elegant"],
  "mafia": ["dark", "edgy"], "gangster": ["streetwear", "dark"], "revenge": ["bold", "dark"],
  "village": ["modest", "earthy"], "tradition": ["modest", "earthy"], "traditional": ["modest", "earthy"],
  "wedding": ["elegant", "romantic"], "love": ["romantic"], "forbidden": ["dramatic", "romantic"],
  "school": ["youthful", "casual"], "campus": ["youthful", "casual"], "hostel": ["youthful", "casual"],
  "money": ["luxe"], "wealth": ["luxe"], "secret": ["sleek"], "betrayal": ["dark", "chic"],
  "second chance": ["romantic"], "arranged marriage": ["elegant", "regal"], "stepmother": ["classic"],
  "spiritual": ["modest", "earthy"], "faith": ["modest"], "nollywood": ["earthy", "chic"],
};

/* how each dressing style shows up in a product's own words */
const STYLE_VOCAB: Record<string, string[]> = {
  elegant: ["elegant", "lace", "gown", "office", "chic", "satin", "midi"],
  classy: ["classy", "blazer", "suit", "heels", "tuxedo", "polo"],
  formal: ["formal", "suit", "tuxedo", "shirt"],
  romantic: ["romantic", "rose", "pink", "floral", "ruffle", "heart"],
  streetwear: ["street", "hoodie", "sneakers", "denim", "cargo", "jogger", "urban", "oversize"],
  athletic: ["sport", "gym", "active", "running", "jersey", "training", "sneakers"],
  classic: ["classic", "timeless", "plain", "minimal", "watch"],
  boho: ["boho", "flowy", "maxi", "bohemian", "printed", "summer"],
  dramatic: ["dramatic", "statement", "party", "bold"],
  dark: ["dark", "black", "gothic", "leather", "midnight"],
  modest: ["modest", "kaftan", "abaya", "long", "boubou"],
  luxe: ["luxe", "silk", "gold", "velvet", "premium", "luxury", "designer"],
  regal: ["royal", "regal", "crown", "empress", "throne"],
  casual: ["casual", "tee", "t-shirt", "cotton", "everyday", "daily", "slides"],
  youthful: ["trendy", "youth", "college", "teen", "kids", "school"],
  colorful: ["colorful", "vibrant", "bright", "multi"],
  edgy: ["edgy", "fierce", "punk", "studs"],
  earthy: ["earthy", "ankara", "wax", "traditional", "wood"],
  sleek: ["sleek", "slim", "fitted", "smart"],
  futuristic: ["futuristic", "tech", "led", "neon", "glow"],
};

type StoryRead = { kind: string; title: string; genre?: string; tags?: string[]; dwellMs?: number };

/* the reader finished (or left) a story — the strongest style signal there is */
export function trackStoryRead({ kind, title, genre, tags, dwellMs = 0 }: StoryRead) {
  const s = load();
  s.events++;
  s.reads++;
  learnWords(s, `${title} ${(tags || []).join(" ")}`, 1);
  // longer reads weigh more: a story they stayed with says more about them
  const w = 0.8 + Math.min(2.2, dwellMs / 60000);
  const tokens = [genre?.toLowerCase(), ...(tags || []).map((t) => t.toLowerCase()),
    ...title.toLowerCase().split(/[^a-zà-ÿ0-9]+/)];
  for (const t of tokens) {
    if (!t) continue;
    const styles = STYLE_MAP[t];
    if (styles) for (const st of styles) bump(s.style, st, w);
  }
  save(s);
}

/* time spent on a reading/watching route — attention is a signal too */
export function trackPageDwell(path: string, ms: number) {
  if (ms < 30000) return;
  const s = load();
  if (/^\/(tales|series|episodes|classics|premium-stories|shorts|movies)/.test(path)) {
    s.events++;
    s.watchs++;
  }
  save(s);
}

/* is the style education complete? fashion stays quiet until it is */
export function styleProfile() {
  const s = load();
  const ranked = Object.entries(s.style).sort((a, b) => b[1] - a[1]);
  return {
    mature: s.reads >= 3 && ranked.length > 0 && ranked[0][1] >= 2,
    reads: s.reads,
    watchs: s.watchs,
    top: ranked.slice(0, 3).map(([k]) => k),
  };
}

/* which dressing styles does this product speak? */
function styleOfProduct(name: string, desc: string, colors: string): string[] {
  const text = `${name} ${desc} ${colors}`.toLowerCase();
  const hits: [string, number][] = [];
  for (const [style, kws] of Object.entries(STYLE_VOCAB)) {
    const n = kws.reduce((c, k) => c + (text.includes(k) ? 1 : 0), 0);
    if (n > 0) hits.push([style, n]);
  }
  return hits.sort((a, b) => b[1] - a[1]).map(([k]) => k);
}

/* ── signals the site can feed the brain ─────────────────────── */

export function trackPageView(path: string, title: string, bodyText = "") {
  const s = load();
  s.events++;
  s.lastRoute = path;
  learnWords(s, `${title} ${path.split("/").join(" ")} ${bodyText.slice(0, 600)}`, 0.5);
  save(s);
}

export function trackProductView(p: Act4Product, weight = 1) {
  const s = load();
  s.events++;
  bump(s.cat, p.category, weight);
  bump(s.supplier, p.supplier, weight * 0.7);
  learnWords(s, `${p.name} ${p.desc}`, weight * 0.8);
  s.seen[p.id] = (s.seen[p.id] || 0) + 1;
  s.lastSeenAt[p.id] = Date.now();
  save(s);
}

export function trackProductClick(p: Act4Product) {
  const s = load();
  s.events++;
  bump(s.cat, p.category, 2.5);
  bump(s.supplier, p.supplier, 1.5);
  learnWords(s, `${p.name} ${p.desc} ${p.colors}`, 1.2);
  s.clickedPriceSum += p.price;
  s.clickedPriceN += 1;
  save(s);
}

export function trackSearch(needle: string) {
  if (!needle.trim()) return;
  const s = load();
  s.events++;
  learnWords(s, needle, 1.5);
  save(s);
}

export function trackPurchase(totalFcfa: number) {
  const s = load();
  s.purchases += 1;
  s.spentTotal += totalFcfa;
  issueCoupons(s);
  save(s);
}

/* ── ad reactions — this is how it learns what pulls and what repels ── */
export function trackAdImpression(productId: string) {
  const s = load();
  s.seen[productId] = (s.seen[productId] || 0) + 1;
  s.lastSeenAt[productId] = Date.now();
  s.lastAdAt = Date.now();
  save(s);
}

export function trackAdClick(productId: string) {
  const s = load();
  s.adFatigue = 0;
  const p = ACT4_PRODUCTS.find((x) => x.id === productId);
  if (p) { bump(s.cat, p.category, 3); bump(s.supplier, p.supplier, 2); }
  save(s);
}

export function trackAdDismiss(productId: string, dwellMs: number) {
  const s = load();
  if (dwellMs < 2500) {
    s.fastDismisses += 1;
    s.adFatigue += 1;
    // pushed away twice fast → quiet mode: only coupon news, rarely
    if (s.adFatigue >= 2) s.quiet = true;
    if (p) bump(s.cat, p.category, -2);
  } else {
    s.fastDismisses = Math.max(0, s.fastDismisses - 1);
    s.slowDismisses += 1;
    s.adFatigue = Math.max(0, s.adFatigue - 1);
    if (s.adFatigue < 2) s.quiet = false;
  }
  save(s);
}

export function brainQuiet() { return load().quiet; }
export function lastAdShownAt() { return load().lastAdAt; }

/* ── coupon engine — unlocked by purchases and browsing depth ── */
type Tier = { need: "purchases" | "interactions"; n: number; code: string; pct: number; label: string };
const TIERS: Tier[] = [
  { need: "interactions", n: 15, code: "VIBE-EXPLORER10", pct: 10, label: "Explorer — 10% off, you earned it" },
  { need: "purchases", n: 1, code: "VIBE-WELCOME5", pct: 5, label: "Welcome back — 5% off" },
  { need: "purchases", n: 3, code: "VIBE-VIP10", pct: 10, label: "VIP — 10% off, regular" },
];

function issueCoupons(s: BrainState) {
  const interactions = s.events;
  for (const t of TIERS) {
    const hit = t.need === "purchases" ? s.purchases >= t.n : interactions >= t.n;
    if (hit && !s.coupons.some((c) => c.code === t.code)) {
      s.coupons.push({ code: t.code, pct: t.pct, label: t.label, unlockedAt: Date.now(), used: false });
    }
  }
}

export function ensureCoupons(): Coupon[] {
  const s = load();
  issueCoupons(s);
  save(s);
  return s.coupons;
}

export function availableCoupons(): Coupon[] {
  return ensureCoupons().filter((c) => !c.used);
}

export function couponByCode(code: string): Coupon | null {
  const c = availableCoupons().find((x) => x.code.toUpperCase() === code.trim().toUpperCase());
  return c || null;
}

export function redeemCoupon(code: string): boolean {
  const s = load();
  const c = s.coupons.find((x) => x.code.toUpperCase() === code.trim().toUpperCase() && !x.used);
  if (!c) return false;
  c.used = true;
  save(s);
  return true;
}

/* ── picking what the ad should whisper about ─────────────────── */

export type AdPick = { product: Act4Product; reason: string; score: number; styles?: string[] };

function customerCoords(): { lat: number | null; lng: number | null; zone: DeliveryZone | null } {
  if (typeof window === "undefined") return { lat: null, lng: null, zone: null };
  try {
    const raw = localStorage.getItem("act4_loc_v1");
    if (raw) {
      const loc = JSON.parse(raw);
      return { lat: loc.lat ?? null, lng: loc.lng ?? null, zone: loc.zone ?? null };
    }
  } catch {}
  return { lat: null, lng: null, zone: null };
}

function proximityScore(p: Act4Product, lat: number | null, lng: number | null, zone: DeliveryZone | null): { score: number; km: number | null } {
  const s = SUPPLIERS[p.supplier];
  let km: number | null = null;
  if (lat !== null && lng !== null) km = haversine(lat, lng, s.lat, s.lng);
  else if (zone?.bounds) {
    const [a, b, c, d] = zone.bounds;
    km = haversine((a + b) / 2, (c + d) / 2, s.lat, s.lng);
  }
  if (km === null) return { score: 0.5, km: null };
  return { score: Math.max(0, 4 - km / 100), km };
}

function reasonFor(p: Act4Product, parts: { trend: boolean; aff: number; prox: { score: number; km: number | null }; wordsHit: number; priceFit: boolean }): string {
  if (parts.prox.km !== null && parts.prox.km < 30) return `Close to you — ≈${parts.prox.km < 10 ? parts.prox.km.toFixed(1) : Math.round(parts.prox.km)} km away`;
  if (parts.aff >= 3) return `Because you keep coming back to ${p.category}`;
  if (parts.wordsHit >= 2) return "It matches what you've been reading about";
  if (parts.trend) return "Trending in the shop right now";
  if (parts.priceFit) return "Priced in the range you like";
  return "Someone else will grab it first";
}

export function pickAd(excludeIds: string[] = []): AdPick | null {
  const s = load();
  const { lat, lng, zone } = customerCoords();
  const avgPrice = s.clickedPriceN >= 3 ? s.clickedPriceSum / s.clickedPriceN : null;
  const topWords = new Set(
    Object.entries(s.words).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([w]) => w)
  );

  const prof = styleProfile();
  let best: AdPick | null = null;
  for (const p of ACT4_PRODUCTS) {
    if (excludeIds.includes(p.id)) continue;
    const prox = proximityScore(p, lat, lng, zone);
    const aff = (s.cat[p.category] || 0) + (s.supplier[p.supplier] || 0) * 0.5;
    const wordsHit = [p.name, p.desc, p.colors, p.category].join(" ").toLowerCase()
      .split(/[^a-zà-ÿ0-9]+/).filter((w) => topWords.has(w)).length;
    const priceFit = avgPrice !== null && Math.abs(p.price - avgPrice) / avgPrice < 0.4;
    const noveltyPenalty = (s.lastSeenAt[p.id] && Date.now() - s.lastSeenAt[p.id] < 6 * 3600000) ? -3 * Math.min(3, s.seen[p.id] || 1) : 0;
    // style education — the brain studies the reader's stories first and
    // only dares speak fashion once it knows their dressing style. Until
    // then the dress waits; other shelves do the talking.
    const pStyles = p.category === "Fashion" ? styleOfProduct(p.name, p.desc, p.colors) : [];
    const styleFit = pStyles.filter((x) => prof.top.includes(x));
    let styleScore = 0;
    let styleReason = "";
    if (p.category === "Fashion") {
      if (!prof.mature) {
        styleScore = -8;
      } else if (styleFit.length > 0) {
        styleScore = 2 + styleFit.length * 2.5;
        styleReason = `Your ${styleFit[0]} style — learned from the stories you read`;
      } else {
        styleScore = -1.5;
      }
    }
    const score =
      (p.featured ? 3 : 0) +
      aff * 2 +
      prox.score * 1.5 +
      wordsHit * 1.5 +
      (priceFit ? 1.5 : 0) +
      noveltyPenalty +
      styleScore +
      Math.random() * 1.2;
    if (!best || score > best.score) {
      best = { product: p, score, reason: "", styles: p.category === "Fashion" ? pStyles.slice(0, 3) : undefined };
      best.reason = styleReason || reasonFor(p, { trend: !!p.featured, aff, prox, wordsHit, priceFit });
    }
  }
  return best;
}

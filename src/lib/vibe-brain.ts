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
// It reads who the person is (gender sense, baby heart) and speaks
// like a personal stylist — "this will look stunning on you" —
// never like a tracker explaining what it noticed.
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
  dims: Record<string, number>;
  themes: Record<string, number>;
  catClicks: Record<string, number>;
  productDwell: Record<string, { ms: number; days: string[]; total: number }>;
  frames: { identity: { shown: number; clicked: number }; price: { shown: number; clicked: number } };
  gender: { m: number; f: number };
  baby: number;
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
    dims: {}, themes: {}, catClicks: {}, productDwell: {},
    frames: { identity: { shown: 0, clicked: 0 }, price: { shown: 0, clicked: 0 } },
    gender: { m: 0, f: 0 }, baby: 0,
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
      for (const k of Object.keys(s.dims)) s.dims[k] *= f;
      for (const k of Object.keys(s.themes)) s.themes[k] *= f;
      s.gender.m *= f;
      s.gender.f *= f;
      s.baby *= f;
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
  "school": ["youthful", "casual"], "hostel": ["youthful", "casual"],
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

/* ── LAYER 6 — who is this person? gender sense + baby heart ──
   Built from revealed preference only: which shelf pulls them,
   what they search, what they swat away. Men's things stay away
   from her, women's from him — and baby things from anyone
   without a soft spot for babies. Until the evidence speaks
   clearly, everything shows. */
const MEN_RE = /\bmen'?s?\b|\bman'?s\b|\bboxers\b|\bneckties?\b/i;
const WOMEN_RE = /\bwomen'?s?\b|\bladies'??\b|\bwoman'?s?\b|\bbodycon\b|\bspaghetti strap\b|\bmaxi dress\b|\bbrooch\b|\blocket\b|\bhair scarf\b|\bcrop hoodie\b/i;
const BABY_RE = /\bbab(?:y|ies)\b|\bteddy\b|\binfant\b|\btoddler\b|\bmy first\b|\bnursery\b/i;

function audienceOf(p: Act4Product): "m" | "f" | null {
  if (MEN_RE.test(p.name)) return "m";
  if (WOMEN_RE.test(p.name)) return "f";
  return null;
}

function isBabyProduct(p: Act4Product): boolean {
  return p.category === "Kids" || BABY_RE.test(p.name);
}

function noteGender(s: BrainState, p: Act4Product, w: number) {
  const a = audienceOf(p);
  if (a === "m") s.gender.m += w;
  else if (a === "f") s.gender.f += w;
}

function noteBaby(s: BrainState, p: Act4Product, w: number) {
  if (isBabyProduct(p)) s.baby += w;
}

/* decided only when the evidence speaks clearly */
export function genderSense(): "m" | "f" | null {
  const s = load();
  if (Math.max(s.gender.m, s.gender.f) < 2.5) return null;
  return s.gender.m >= s.gender.f ? "m" : "f";
}

/* how warm this person's heart is toward babies — negative means
   keep the baby shelf away from them entirely */
export function babyHeart(): number {
  return load().baby;
}

/* ── the pairing voice — a stylist speaks outfits, not data ──
   "Perfect with your black Sunday bag for this Sunday." The brain
   remembers the pieces that held someone's attention and speaks
   as if they already belong to them. It never explains how it
   knows — the listener fills the gap and wonders. */
function shortName(name: string): string {
  return name.replace(/\(.*?\)/g, "").split(/\s+/).filter(Boolean).slice(0, 4)
    .join(" ").toLowerCase().replace(/[',]/g, "");
}

function pairingLine(productId: string): string | null {
  const s = load();
  const me = ACT4_PRODUCTS.find((x) => x.id === productId);
  if (!me || (me.category !== "Fashion" && me.category !== "Beauty")) return null;
  // baby-lovers hear the babies' wear in the answer
  if (me.category === "Fashion" && s.baby >= 1.5) {
    const babyItem = rememberedExcept(s, productId, isBabyProduct);
    if (babyItem) return "Matches the babies' colorful wear perfectly";
  }
  // the piece they kept coming back to becomes "yours"
  const other = rememberedExcept(s, productId, (p) =>
    p.category === me.category || (me.category === "Fashion" && p.category === "Beauty"));
  if (!other) return null;
  const day = new Date().getDay();
  const occasion = day === 0 ? "this Sunday" : day === 6 ? "this Saturday" : day === 5 ? "the weekend" : "";
  return `Perfect with your ${shortName(other.name)}${occasion ? ` for ${occasion}` : ""}`;
}

/* the best-remembered product matching a filter, excluding one id */
function rememberedExcept(s: BrainState, exceptId: string, match: (p: Act4Product) => boolean): Act4Product | null {
  let best: { p: Act4Product; score: number } | null = null;
  for (const [id, d] of Object.entries(s.productDwell)) {
    if (id === exceptId || d.days.length < 1 || d.total < 3000) continue;
    const p = ACT4_PRODUCTS.find((x) => x.id === id);
    if (!p || !match(p)) continue;
    const score = d.days.length * 2 + d.total / 20000;
    if (!best || score > best.score) best = { p, score };
  }
  return best ? best.p : null;
}

/* ── LAYER 2 — life themes: the stories a person reads reveal the
   life they dream of. boss-energy, campus-life, faith-occasion,
   village-glam, royal-formal, night-romance, sweet-love, dark-power,
   family-warm. A strong theme the reader never shops for is the
   craving they don't know they have — the gap detector hunts it. */
const THEME_MAP: Record<string, string> = {
  billionaire: "boss-energy", ceo: "boss-energy", office: "boss-energy", money: "boss-energy",
  hustle: "boss-energy", wealth: "boss-energy", contract: "boss-energy", business: "boss-energy",
  campus: "campus-life", school: "campus-life", hostel: "campus-life", student: "campus-life", lecture: "campus-life",
  church: "faith-occasion", faith: "faith-occasion", pastor: "faith-occasion", prayer: "faith-occasion",
  village: "village-glam", tradition: "village-glam", traditional: "village-glam", chief: "village-glam",
  palace: "royal-formal", royal: "royal-formal", prince: "royal-formal", king: "royal-formal", throne: "royal-formal",
  night: "night-romance", desire: "night-romance", forbidden: "night-romance", seduction: "night-romance", midnight: "night-romance",
  love: "sweet-love", romance: "sweet-love", heart: "sweet-love", kiss: "sweet-love",
  mafia: "dark-power", gangster: "dark-power", revenge: "dark-power", betrayal: "dark-power",
  family: "family-warm", mother: "family-warm", home: "family-warm", sister: "family-warm",
};
const THEME_TO_STYLES: Record<string, string[]> = {
  "boss-energy": ["classy", "formal", "luxe"],
  "campus-life": ["youthful", "casual", "streetwear"],
  "faith-occasion": ["modest", "elegant", "classic"],
  "village-glam": ["earthy", "modest", "colorful"],
  "royal-formal": ["regal", "elegant", "luxe"],
  "night-romance": ["dramatic", "romantic", "sleek"],
  "sweet-love": ["romantic", "chic"],
  "dark-power": ["dark", "edgy", "streetwear"],
  "family-warm": ["classic", "casual", "modest"],
};

/* ── LAYER 3 — the style vector: a person and a garment meet in the
   same six-dimensional space (bold, formal, warm, glam, modest,
   street). The person's vector grows from stories, stares and
   clicks; every garment carries its own vector. Only pairs that
   truly overlap get introduced. */
type Dim = "bold" | "formal" | "warm" | "glam" | "modest" | "street";
const STYLE_TO_DIMS: Record<string, Partial<Record<Dim, number>>> = {
  elegant: { formal: 1, glam: 0.6 }, classy: { formal: 1 }, formal: { formal: 1.2 },
  romantic: { warm: 1 }, streetwear: { street: 1, bold: 0.5 }, athletic: { street: 0.8 },
  classic: { formal: 0.4 }, boho: { warm: 0.8 }, dramatic: { bold: 1, glam: 0.5 },
  dark: { bold: 0.8 }, modest: { modest: 1.2 }, luxe: { glam: 1, formal: 0.3 },
  regal: { formal: 0.8, glam: 0.8 }, casual: {}, youthful: { warm: 0.5, street: 0.3 },
  colorful: { warm: 0.8, bold: 0.3 }, edgy: { bold: 1.2 }, earthy: { modest: 0.6, warm: 0.6 },
  sleek: { formal: 0.5 }, futuristic: { bold: 0.5 },
};

function addDims(s: BrainState, styles: string[], w: number) {
  for (const st of styles) {
    const vec = STYLE_TO_DIMS[st];
    if (!vec) continue;
    for (const [d, v] of Object.entries(vec)) bump(s.dims, d, (v || 0) * w);
  }
}

function dimVectorOf(styles: string[]): Record<string, number> {
  const v: Record<string, number> = {};
  for (const st of styles) {
    const vec = STYLE_TO_DIMS[st];
    if (!vec) continue;
    for (const [d, x] of Object.entries(vec)) v[d] = (v[d] || 0) + (x || 0);
  }
  return v;
}

/* cosine similarity in style space — 0 strangers, 1 twins */
function vectorSim(a: Record<string, number>, b: Record<string, number>): number {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  let dot = 0, na = 0, nb = 0;
  for (const k of keys) { const x = a[k] || 0, y = b[k] || 0; dot += x * y; na += x * x; nb += y * y; }
  if (!na || !nb) return 0;
  return dot / Math.sqrt(na * nb);
}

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
    if (styles) { for (const st of styles) bump(s.style, st, w); addDims(s, styles, w * 0.8); }
    const theme = THEME_MAP[t];
    if (theme) bump(s.themes, theme, w);
    // stories about babies warm (or cool) the baby heart
    if (BABY_RE.test(t) || /^(pregnan|motherhood|christening|godmother)/.test(t)) s.baby += 0.25 * w;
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
  noteGender(s, p, weight * 0.3);
  noteBaby(s, p, weight * 0.3);
  s.seen[p.id] = (s.seen[p.id] || 0) + 1;
  s.lastSeenAt[p.id] = Date.now();
  save(s);
}

export function trackProductClick(p: Act4Product) {
  const s = load();
  s.events++;
  bump(s.cat, p.category, 2.5);
  bump(s.catClicks, p.category, 1);
  bump(s.supplier, p.supplier, 1.5);
  learnWords(s, `${p.name} ${p.desc} ${p.colors}`, 1.2);
  addDims(s, styleOfProduct(p.name, p.desc, p.colors), 1.2);
  noteGender(s, p, 1.2);
  noteBaby(s, p, 1.5);
  s.clickedPriceSum += p.price;
  s.clickedPriceN += 1;
  save(s);
}

export function trackSearch(needle: string) {
  if (!needle.trim()) return;
  const s = load();
  s.events++;
  learnWords(s, needle, 1.5);
  if (/\bmen'?s?\b|\bfor men\b|\bman'?s\b/i.test(needle)) s.gender.m += 1;
  if (/\bwomen'?s?\b|\bfor women\b|\bladies\b|\bwoman'?s\b/i.test(needle)) s.gender.f += 1;
  if (BABY_RE.test(needle) || /\bfor baby\b/i.test(needle)) s.baby += 1;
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
  if (p) { bump(s.cat, p.category, 3); bump(s.supplier, p.supplier, 2); noteGender(s, p, 1.2); noteBaby(s, p, 1.5); }
  save(s);
}

export function trackAdDismiss(productId: string, dwellMs: number) {
  const s = load();
  if (dwellMs < 2500) {
    s.fastDismisses += 1;
    s.adFatigue += 1;
    // pushed away twice fast → quiet mode: only coupon news, rarely
    if (s.adFatigue >= 2) s.quiet = true;
    const p = ACT4_PRODUCTS.find((x) => x.id === productId);
    if (p) {
      bump(s.cat, p.category, -2);
      if (isBabyProduct(p)) s.baby -= 0.8; // swatted away: no soft spot here
    }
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

/* ── LAYER 1 — silent signals: what they do without clicking ──
   Dwell: how long a card holds their eyes. Revisit: returning to
   the same product across different days. Scroll pause: scrolling
   fast, then suddenly slow — the eye caught on something. */

const todayKey = () => new Date().toISOString().slice(0, 10);

export function trackProductDwell(id: string, ms: number) {
  if (ms < 1200) return;
  const s = load();
  s.events++;
  const d = s.productDwell[id] || { ms: 0, days: [], total: 0 };
  d.ms += ms;
  d.total += ms;
  const t = todayKey();
  if (!d.days.includes(t)) d.days.push(t);
  if (d.days.length > 30) d.days.shift();
  s.productDwell[id] = d;
  const p = ACT4_PRODUCTS.find((x) => x.id === id);
  if (p && d.ms >= 2500) {
    addDims(s, styleOfProduct(p.name, p.desc, p.colors), 0.5); // staring is wanting
    noteGender(s, p, 0.6);
    noteBaby(s, p, 0.6);
    s.seen[p.id] = (s.seen[p.id] || 0) + 1;
    s.lastSeenAt[p.id] = Date.now();
    if (d.ms >= 4000) bump(s.cat, p.category, 0.6);
  }
  save(s);
}

/* the eye caught on this card mid-scroll — a want they didn't choose */
export function trackScrollPause(id: string) {
  const s = load();
  s.events++;
  const p = ACT4_PRODUCTS.find((x) => x.id === id);
  if (p) {
    addDims(s, styleOfProduct(p.name, p.desc, p.colors), 0.4);
    noteGender(s, p, 0.4);
    noteBaby(s, p, 0.4);
    bump(s.cat, p.category, 0.4);
    s.seen[p.id] = (s.seen[p.id] || 0) + 1;
    s.lastSeenAt[p.id] = Date.now();
  }
  save(s);
}

/* ── LAYER 4 — timing: obsession + the wallet calendar ── */

/* obsession = a product they keep returning to across days, or
   stare at for a long time. Score ≥4 means the want is real. */
export function obsessionId(): string | null {
  const s = load();
  let best: { id: string; score: number } | null = null;
  for (const [id, d] of Object.entries(s.productDwell)) {
    const score = d.days.length * 3 + Math.min(3, d.total / 20000);
    if (score >= 4 && (!best || score > best.score)) best = { id, score };
  }
  return best ? best.id : null;
}

/* Cameroon salaries land at month-end — wallets open 28th–2nd */
export function isPaydayWindow(): boolean {
  const day = new Date().getDate();
  return day >= 28 || day <= 2;
}

/* ── LAYER 5 — language: learn whether identity or price moves
   THIS person. Both frames are tested, the click-through decides,
   and 30% of teasers keep exploring so the learning never stops. */
export type Frame = "identity" | "price";

export function pickFrame(): Frame {
  const s = load();
  const sid = (s.frames.identity.clicked + 1) / (s.frames.identity.shown + 2);
  const spr = (s.frames.price.clicked + 1) / (s.frames.price.shown + 2);
  if (Math.random() < 0.3) return Math.random() < 0.5 ? "identity" : "price";
  if (isPaydayWindow() && spr > 0.08) return "price";
  return sid >= spr ? "identity" : "price";
}

export function trackFrameShown(f: Frame) {
  const s = load();
  s.frames[f].shown += 1;
  save(s);
}

export function trackFrameClick(f: Frame) {
  const s = load();
  s.frames[f].clicked += 1;
  save(s);
}

/* the styles of a product by id — for teaser copy */
export function stylesOfProductById(id: string): string[] {
  const p = ACT4_PRODUCTS.find((x) => x.id === id);
  return p ? styleOfProduct(p.name, p.desc, p.colors) : [];
}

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

export type AdPick = {
  product: Act4Product;
  reason: string;
  score: number;
  styles?: string[];
  gap?: boolean;
};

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
  // the stylist voice: assertive, warm, and silent about how it knows
  if (parts.prox.km !== null && parts.prox.km < 30) return "Just around the corner — quick delivery to your side";
  if (parts.aff >= 3) return "Hand-picked for you — this is your kind of shelf";
  if (parts.wordsHit >= 2) return "This one is you, through and through";
  if (parts.trend) return "Trending in the shop right now";
  if (parts.priceFit) return "At your kind of price";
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
  // LAYER 3 — the person, as a vector in style space
  const personVec = { ...s.dims };
  // LAYER 2 — the gap detector: a life-theme they read hard but never
  // shop. That quiet gap is the craving they don't know they have.
  const topTheme = Object.entries(s.themes).sort((a, b) => b[1] - a[1])[0];
  const gapStyles = topTheme && topTheme[1] >= 2.5 && prof.mature && (s.catClicks["Fashion"] || 0) < 3
    ? THEME_TO_STYLES[topTheme[0]]
    : null;
  // LAYER 4 — the obsession, if one is burning
  const obId = obsessionId();
  // LAYER 6 — who is this person? never show him her shelf, or her
  // his — and the baby shelf waits for a soft spot
  const gender = genderSense();
  let best: AdPick | null = null;
  let bestIsOb = false;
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
        styleReason = `This ${styleFit[0]} piece will look stunning on you`;
      } else {
        styleScore = -1.5;
      }
      // LAYER 3 — vector similarity decides the final introduction
      const sim = vectorSim(personVec, dimVectorOf(pStyles));
      styleScore += sim >= 0.15 ? sim * 6 : -1;
    }
    // LAYER 6 — the gender and baby gates
    const aud = audienceOf(p);
    let gate = 0;
    if (gender && aud && aud !== gender) gate -= 7;
    if (isBabyProduct(p)) {
      if (s.baby <= -0.5) gate -= 9; // no soft spot — the baby shelf sleeps
      else if (s.baby < 1.2) gate -= 1.2; // undecided — don't lead with it
      else gate += 1.2;
    }
    // LAYER 2 — the mirror moment: first fashion push into the
    // theme they clearly love reading about but never shop
    const gapHit = !!(gapStyles && p.category === "Fashion" && pStyles.some((x) => gapStyles.includes(x)));
    // LAYER 4 — obsession override: the product they keep coming
    // back to, day after day. Speak exactly there, with the push.
    const isOb = p.id === obId;
    const score =
      (p.featured ? 3 : 0) +
      aff * 2 +
      prox.score * 1.5 +
      wordsHit * 1.5 +
      (priceFit ? 1.5 : 0) +
      noveltyPenalty +
      styleScore +
      gate +
      (gapHit ? 2.5 : 0) +
      (isOb ? 14 : 0) +
      Math.random() * 1.2;
    if (!best || score > best.score) {
      best = {
        product: p, score, reason: "",
        styles: p.category === "Fashion" ? pStyles.slice(0, 3) : undefined,
        gap: gapHit,
      };
      bestIsOb = isOb;
      best.reason = isOb
        ? "Still thinking about this one? A little push, just for you"
        : gapHit
          ? "This will look stunning on you"
          : styleReason || reasonFor(p, { trend: !!p.featured, aff, prox, wordsHit, priceFit });
    }
  }
  // the pairing voice: when the brain remembers a piece this person
  // kept coming back to, the teaser speaks outfits — never data
  if (best && !bestIsOb) {
    const pair = pairingLine(best.product.id);
    if (pair) best.reason = pair;
  }
  return best;
}

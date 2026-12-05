"use client";
// ============================================================
// ACT4 Onlineshop — the store inside /markets.
// Rebuilt in Next.js from the boss's original PHP store:
//   • mall entrance + round logo hero + both suppliers glowing
//   • home shows ONLY trending (rotating) + closest-to-you with
//     locations & prices + category tiles — never all 100+ goods
//   • click a category tile → its FULL shelf, old-store style
//   • distance engine (port of cart.php): geolocation → zone →
//     transport added automatically
//   • checkout emails the order to the owner's Gmail via
//     /api/order (nodemailer, like the old PHPMailer flow), with
//     coupon redemption; WhatsApp stays as fallback + float
//   • every click/search/purchase feeds VibeBrain
// Catalog + zones live in src/config/act4.ts — edit to refresh.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  ACT4, ACT4_PRODUCTS, SUPPLIERS, DELIVERY_ZONES,
  type Act4Product, type DeliveryZone,
} from "@/config/act4";
import { detectZone, fcfa, haversine, zoneById } from "@/lib/act4-delivery";
import {
  availableCoupons, couponByCode, redeemCoupon, trackProductClick,
  trackProductView, trackPurchase, trackSearch, type Coupon,
} from "@/lib/vibe-brain";
import { useCardDwell } from "@/components/vibetales/card-probe";
import {
  CheckCircle2, ChevronLeft, ChevronRight, Mail, MapPin, Minus, Plus,
  Search, ShoppingBag, ShoppingCart, Tag, Trash2, X,
} from "lucide-react";

const CART_KEY = "act4_cart_v1";
const LOC_KEY = "act4_loc_v1";
const SEEN_KEY = "act4_intro_seen_v1";

type CartLine = { id: string; qty: number };
type SupplierKey = keyof typeof SUPPLIERS;

/* neat section titles — "Other" is really Phins medical equipment */
const CATEGORY_TITLE: Record<string, string> = {
  Fashion: "Fashion",
  Electronics: "Electronics",
  Beauty: "Beauty & Care",
  Home: "Home",
  Kids: "Kids",
  Other: "Medical Equipment — Phins",
};
const CATEGORY_ORDER = ["Fashion", "Electronics", "Beauty", "Home", "Kids", "Other"];

function waLink(text: string) {
  return `https://wa.me/${ACT4.whatsapp}?text=${encodeURIComponent(text)}`;
}

/* ── the mall entrance — faithful port of #mallEntrance ── */
function MallEntrance({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState<"in" | "out" | "gone">("in");
  useEffect(() => {
    const t1 = setTimeout(() => setPhase("out"), 3200);
    const t2 = setTimeout(() => { setPhase("gone"); onDone(); }, 4600);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [onDone]);
  if (phase === "gone") return null;
  return (
    <div
      className={`fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[#050509] transition-opacity duration-1000 ${
        phase === "in" ? "opacity-100" : "opacity-0"
      }`}
    >
      <style>{`
        @keyframes act4holo { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }
        @keyframes act4spot { 0%{width:0;height:0} 100%{width:150vw;height:150vw} }
        @keyframes act4line { 0%{width:0} 100%{width:300px} }
        .act4-spot { position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); border-radius:50%;
          background:radial-gradient(circle, rgba(167,139,250,.4) 0%, rgba(96,165,250,.2) 40%, transparent 70%);
          filter:blur(60px); animation:act4spot 1.8s cubic-bezier(.16,1,.3,1) forwards; }
        .act4-word { position:relative; z-index:2; font-size:clamp(2rem,8vw,6rem); letter-spacing:.2em;
          color:transparent; background:linear-gradient(90deg,#f9a8d4,#a78bfa,#60a5fa,#22d3ee);
          background-size:300% 100%; -webkit-background-clip:text; background-clip:text;
          text-shadow:0 0 80px rgba(167,139,250,.4); animation:act4holo 4s ease infinite; }
        .act4-sub { position:relative; z-index:2; margin-top:2rem; font-size:.8rem; letter-spacing:.5em;
          text-transform:uppercase; color:#8888a8; }
        .act4-line { position:absolute; bottom:30%; left:50%; transform:translateX(-50%); height:1px;
          background:linear-gradient(90deg,transparent,#a78bfa,transparent);
          box-shadow:0 0 20px rgba(167,139,250,.4); animation:act4line 1.5s cubic-bezier(.16,1,.3,1) .8s forwards; }
      `}</style>
      <div className="act4-spot" />
      <div className="act4-word">WELCOME TO {ACT4.name}</div>
      <div className="act4-sub">{ACT4.tagline}</div>
      <div className="act4-line" />
    </div>
  );
}

/* ── supplier glow badge — the owner's name, gently cycling colors ── */
function SupplierGlow({ supplier }: { supplier: SupplierKey }) {
  const cls = supplier === "ACT4" ? "glow-act4" : "glow-phins";
  return (
    <span
      className={`absolute right-2 top-2 z-10 rounded-full border border-white/15 bg-black/55 px-2 py-0.5 text-[10px] font-extrabold tracking-widest ${cls}`}
    >
      {supplier}
    </span>
  );
}

/* WhatsApp brand glyph for the float button */
function WaGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 448 512" fill="currentColor" className={className} aria-hidden="true">
      <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.7 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z" />
    </svg>
  );
}

type LocState = {
  lat: number | null;
  lng: number | null;
  zone: DeliveryZone | null;
  src: "geo" | "zone" | null;
};

/* ── checkout modal: destination → transport + coupon → email order ── */
function CheckoutModal({
  cart, products, loc, setLoc, onClose, onDone,
}: {
  cart: CartLine[];
  products: Act4Product[];
  loc: LocState;
  setLoc: (l: LocState) => void;
  onClose: () => void;
  onDone: () => void;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState(ACT4.payments[0]);
  const [geoBusy, setGeoBusy] = useState(false);
  const [geoErr, setGeoErr] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [couponErr, setCouponErr] = useState("");
  const [sending, setSending] = useState(false);
  const [sentId, setSentId] = useState("");
  const [sendErr, setSendErr] = useState("");

  const lines = cart.map((l) => {
    const p = products.find((x) => x.id === l.id);
    return p ? { p, qty: l.qty } : null;
  }).filter(Boolean) as { p: Act4Product; qty: number }[];
  const itemsTotal = lines.reduce((s, l) => s + l.p.price * l.qty, 0);
  const discount = coupon ? Math.round((itemsTotal * coupon.pct) / 100) : 0;
  const transport = loc.zone ? loc.zone.price : null;
  const grand = transport !== null ? itemsTotal - discount + transport : null;
  const suppliersInCart = Array.from(new Set(lines.map((l) => l.p.supplier)));
  const spareCoupons = availableCoupons().filter((c) => c.code !== coupon?.code);

  const useMyLocation = () => {
    setGeoBusy(true); setGeoErr("");
    if (!("geolocation" in navigator)) { setGeoBusy(false); setGeoErr("This browser cannot share location — pick your zone below."); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { zone } = detectZone(pos.coords.latitude, pos.coords.longitude);
        setGeoBusy(false);
        if (zone) setLoc({ ...loc, lat: pos.coords.latitude, lng: pos.coords.longitude, zone, src: "geo" });
        else { setGeoErr("You seem to be outside Cameroon — pick your zone below."); setLoc({ ...loc, lat: pos.coords.latitude, lng: pos.coords.longitude, zone: null, src: "geo" }); }
      },
      () => { setGeoBusy(false); setGeoErr("Location denied — no problem, pick your zone below."); },
      { timeout: 10000 }
    );
  };

  const applyCoupon = () => {
    setCouponErr("");
    const c = couponByCode(couponInput);
    if (!c) { setCouponErr("That code is not active for this account yet."); return; }
    setCoupon(c);
    setCouponInput("");
  };

  const waFallback = () => {
    const items = lines.map((l, i) => `${i + 1}. ${l.qty}× ${l.p.name} — ${fcfa(l.p.price * l.qty)}`).join("\n");
    const dest = loc.zone ? `${loc.zone.name} — transport ${fcfa(loc.zone.price)} (${loc.zone.days})` : "destination not set yet";
    const total = grand !== null ? fcfa(grand) : `${fcfa(itemsTotal - discount)} + transport`;
    const msg =
      `Hello ${ACT4.name}! 🛍 New order:\n\n${items}\n\n` +
      `Items: ${fcfa(itemsTotal)}${coupon ? `\nCoupon ${coupon.code}: -${fcfa(discount)}` : ""}\nDelivery to: ${dest}\nTOTAL: ${total}\n\n` +
      `Name: ${name || "-"}\nPhone: ${phone || "-"}\nAddress: ${address || "-"}\nPayment: ${payment}`;
    window.open(waLink(msg), "_blank", "noopener");
  };

  const send = async () => {
    setSending(true); setSendErr("");
    try {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: lines.map((l) => ({ name: l.p.name, qty: l.qty, price: l.p.price, supplier: l.p.supplier })),
          name, phone, address, payment,
          zone: loc.zone ? { name: loc.zone.name, areas: loc.zone.areas, price: loc.zone.price, days: loc.zone.days } : null,
          transport, discount,
          couponCode: coupon?.code || undefined,
          total: grand ?? undefined,
          suppliers: suppliersInCart.map((s) => `${s} (${SUPPLIERS[s].label})`),
        }),
      });
      const data = await res.json();
      if (data.ok) {
        if (coupon) redeemCoupon(coupon.code);
        trackPurchase(grand ?? itemsTotal);
        setSentId(data.orderId);
      } else {
        setSendErr(data.error || "The order could not be emailed — send it on WhatsApp instead.");
      }
    } catch {
      setSendErr("Network hiccup — send it on WhatsApp instead.");
    }
    setSending(false);
  };

  /* success card */
  if (sentId) {
    return (
      <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4" onClick={onDone}>
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-card p-6 text-center" onClick={(e) => e.stopPropagation()}>
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15">
            <CheckCircle2 className="h-8 w-8 text-emerald-500" />
          </div>
          <h3 className="mt-4 font-display text-xl font-bold">Order sent!</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Your order <b className="text-foreground">{sentId}</b> landed in the shop owner&apos;s inbox.
            Expect a confirmation call or message on <b>{phone}</b> shortly.
          </p>
          {coupon && (
            <p className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.08] px-3 py-2 text-xs text-emerald-400">
              🎟 Coupon {coupon.code} redeemed — {coupon.pct}% off this order.
            </p>
          )}
          <button onClick={onDone} className="mt-5 w-full rounded-xl bg-violet-600 px-4 py-3 text-sm font-bold text-white transition-transform hover:-translate-y-0.5">
            Back to the shop
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-6" onClick={onClose}>
      <div
        className="max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-white/10 bg-card p-5 sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold">Checkout — order by email</h3>
          <button onClick={onClose} className="rounded-full p-1.5 hover:bg-muted" aria-label="Close checkout">
            <X className="h-4 w-4" />
          </button>
        </div>
        <ul className="mt-3 space-y-1.5 text-sm">
          {lines.map((l) => (
            <li key={l.p.id} className="flex justify-between gap-3">
              <span className="text-muted-foreground">{l.qty}× {l.p.name}</span>
              <span className="font-semibold">{fcfa(l.p.price * l.qty)}</span>
            </li>
          ))}
          <li className="flex justify-between border-t border-white/10 pt-2">
            <span className="font-semibold">Items</span>
            <span className="font-semibold">{fcfa(itemsTotal)}</span>
          </li>
        </ul>

        {/* ── destination: see the location, choose yours, transport added ── */}
        <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
          <p className="text-xs font-bold uppercase tracking-widest text-violet-400">Delivery destination</p>
          <button
            onClick={useMyLocation}
            disabled={geoBusy}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-violet-500/40 bg-violet-500/10 px-3 py-2.5 text-xs font-bold text-violet-300 transition-colors hover:bg-violet-500/20 disabled:opacity-50"
          >
            <MapPin className="h-3.5 w-3.5" />
            {geoBusy ? "Finding you…" : "Use my location — we detect your zone"}
          </button>
          {geoErr && <p className="mt-1.5 text-[11px] text-rose-400">{geoErr}</p>}
          <select
            value={loc.zone?.id ?? ""}
            onChange={(e) => setLoc({ ...loc, zone: e.target.value ? zoneById(e.target.value) ?? null : null, src: "zone" })}
            className="mt-2 w-full rounded-xl border border-white/10 bg-background px-3 py-2.5 text-sm outline-none focus:border-violet-500/60"
          >
            <option value="">— or select your zone —</option>
            {DELIVERY_ZONES.map((z) => (
              <option key={z.id} value={z.id}>
                {z.name} — {z.price === 0 ? "FREE" : fcfa(z.price)} · {z.days}
              </option>
            ))}
          </select>
          {loc.zone && (
            <div className="mt-2 rounded-xl border border-cyan-500/30 bg-cyan-500/[0.06] p-3">
              <p className="text-sm font-bold text-cyan-400">{loc.zone.name}</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">{loc.zone.areas}</p>
              <p className="mt-1.5 text-xs">
                <span className="font-bold text-cyan-400">{loc.zone.price === 0 ? "FREE" : fcfa(loc.zone.price)}</span>
                <span className="text-muted-foreground"> · {loc.zone.days}</span>
              </p>
            </div>
          )}
        </div>

        {/* ── coupon ── */}
        <div className="mt-3 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">Coupon</p>
          {coupon ? (
            <div className="mt-2 flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/[0.08] px-3 py-2">
              <span className="text-xs font-bold text-emerald-400">🎟 {coupon.code} — {coupon.pct}% off (−{fcfa(discount)})</span>
              <button onClick={() => setCoupon(null)} className="text-muted-foreground hover:text-foreground" aria-label="Remove coupon"><X className="h-3.5 w-3.5" /></button>
            </div>
          ) : (
            <>
              <div className="mt-2 flex gap-2">
                <input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Coupon code"
                  className="flex-1 rounded-xl border border-white/10 bg-background px-3 py-2.5 text-sm uppercase outline-none focus:border-emerald-500/60"
                />
                <button onClick={applyCoupon} className="flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-400 hover:bg-emerald-500/20">
                  <Tag className="h-3.5 w-3.5" /> Apply
                </button>
              </div>
              {couponErr && <p className="mt-1.5 text-[11px] text-rose-400">{couponErr}</p>}
              {spareCoupons.length > 0 && (
                <p className="mt-2 text-[11px] text-muted-foreground">
                  Yours to use: {spareCoupons.map((c) => c.code).join(", ")}
                </p>
              )}
            </>
          )}
        </div>

        {/* transport + discount + total */}
        {transport !== null && (
          <ul className="mt-3 space-y-1.5 text-sm">
            <li className="flex justify-between gap-3">
              <span className="text-muted-foreground">Transport {suppliersInCart.length > 1 ? "(both stock points, one delivery)" : ""}</span>
              <span className={transport === 0 ? "font-bold text-cyan-400" : "font-semibold"}>
                {transport === 0 ? "FREE" : fcfa(transport)}
              </span>
            </li>
            {discount > 0 && (
              <li className="flex justify-between gap-3">
                <span className="text-emerald-500">Coupon {coupon?.code}</span>
                <span className="font-semibold text-emerald-500">− {fcfa(discount)}</span>
              </li>
            )}
            <li className="flex justify-between border-t border-white/10 pt-2 text-base">
              <span className="font-bold">Total</span>
              <span className="font-bold text-emerald-500">{fcfa(itemsTotal - discount + transport)}</span>
            </li>
          </ul>
        )}

        <div className="mt-4 space-y-3">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name *"
            className="w-full rounded-xl border border-white/10 bg-background px-3 py-2.5 text-sm outline-none focus:border-violet-500/60" />
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone / WhatsApp number *" inputMode="tel"
            className="w-full rounded-xl border border-white/10 bg-background px-3 py-2.5 text-sm outline-none focus:border-violet-500/60" />
          <textarea value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Quartier / landmark (optional)" rows={2}
            className="w-full resize-none rounded-xl border border-white/10 bg-background px-3 py-2.5 text-sm outline-none focus:border-violet-500/60" />
          <div className="flex flex-wrap gap-2">
            {ACT4.payments.map((pm) => (
              <button key={pm} onClick={() => setPayment(pm)}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  payment === pm
                    ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-500"
                    : "border-white/10 text-muted-foreground hover:text-foreground"
                }`}>
                {pm}
              </button>
            ))}
          </div>
          <button
            onClick={send}
            disabled={!name.trim() || !phone.trim() || !loc.zone || sending}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-bold uppercase tracking-wide text-white shadow-[0_4px_25px_rgba(124,58,237,.4)] transition-all hover:-translate-y-0.5 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Mail className="h-4 w-4" />
            {sending ? "Sending your order…" : "Send order"}
          </button>
          {sendErr && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/[0.08] p-3">
              <p className="text-xs text-rose-400">{sendErr}</p>
              <button onClick={waFallback} className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 py-2.5 text-xs font-bold text-white">
                Send the same order on WhatsApp
              </button>
            </div>
          )}
          <p className="text-center text-[11px] text-muted-foreground">
            {loc.zone
              ? "Your order goes straight to the shop owner's email — transport and coupon included."
              : "Choose your delivery zone first — the transport cost is added automatically."}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ── main store ── */
export function Act4Store() {
  const [entrance, setEntrance] = useState<"wait" | "show" | "done">("wait");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const [q, setQ] = useState("");
  const [view, setView] = useState<string>("home"); // "home" or a category
  const [catFilter, setCatFilter] = useState("");
  const [rotCat, setRotCat] = useState<string>("Fashion");
  const [rotPaused, setRotPaused] = useState(false);
  const [loc, setLoc] = useState<LocState>({ lat: null, lng: null, zone: null, src: null });
  const [geoErr, setGeoErr] = useState("");
  const [geoBusy, setGeoBusy] = useState(false);
  const [spotlight, setSpotlight] = useState<string | null>(null);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (raw) setCart(JSON.parse(raw));
      const rawLoc = localStorage.getItem(LOC_KEY);
      if (rawLoc) setLoc(JSON.parse(rawLoc));
    } catch {}
    if (!sessionStorage.getItem(SEEN_KEY)) setEntrance("show");
    else setEntrance("done");
    // gentle auto-detect once per session — falls back to zone picker
    if (!sessionStorage.getItem("act4_geo_tried")) {
      try { sessionStorage.setItem("act4_geo_tried", "1"); } catch {}
      if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const { zone } = detectZone(pos.coords.latitude, pos.coords.longitude);
            if (mounted.current && zone) setLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude, zone, src: "geo" });
          },
          () => {},
          { timeout: 8000 }
        );
      }
    }
    // deep link from the ad brain: /markets?p=<id> → open that category, spotlight the product
    try {
      const pid = new URLSearchParams(window.location.search).get("p");
      if (pid) {
        const p = ACT4_PRODUCTS.find((x) => x.id === pid);
        if (p) {
          setView(p.category);
          setSpotlight(pid);
          trackProductView(p, 2);
          setTimeout(() => {
            document.getElementById(`spot-${pid}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
          }, 600);
        }
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (!mounted.current) return;
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch {}
  }, [cart]);

  useEffect(() => {
    if (!mounted.current) return;
    try { localStorage.setItem(LOC_KEY, JSON.stringify(loc)); } catch {}
  }, [loc]);

  const markSeen = () => {
    try { sessionStorage.setItem(SEEN_KEY, "1"); } catch {}
    setEntrance("done");
  };

  /* trending rotation — changes between categories every 6s */
  useEffect(() => {
    if (rotPaused || checkout || cartOpen || view !== "home") return;
    const t = setInterval(() => {
      setRotCat((c) => CATEGORY_ORDER[(CATEGORY_ORDER.indexOf(c) + 1) % CATEGORY_ORDER.length]);
    }, 6000);
    return () => clearInterval(t);
  }, [rotPaused, checkout, cartOpen, view]);

  const useMyLocation = () => {
    setGeoBusy(true); setGeoErr("");
    if (!("geolocation" in navigator)) { setGeoBusy(false); setGeoErr("No location support — pick your zone instead."); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { zone } = detectZone(pos.coords.latitude, pos.coords.longitude);
        setGeoBusy(false);
        if (zone) setLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude, zone, src: "geo" });
        else { setGeoErr("You seem to be outside Cameroon — pick your zone instead."); setLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude, zone: null, src: "geo" }); }
      },
      () => { setGeoBusy(false); setGeoErr("Location denied — pick your zone below instead."); },
      { timeout: 10000 }
    );
  };

  /* distance from the customer to a supplier's stock point (km) */
  const kmTo = (supplier: SupplierKey): number | null => {
    const s = SUPPLIERS[supplier];
    if (loc.lat !== null && loc.lng !== null) return haversine(loc.lat, loc.lng, s.lat, s.lng);
    if (loc.zone?.bounds) {
      const [a, b, c, d] = loc.zone.bounds;
      return haversine((a + b) / 2, (c + d) / 2, s.lat, s.lng);
    }
    return null;
  };

  const byNearest = (list: Act4Product[]) => {
    if (kmTo("ACT4") === null && kmTo("Phins") === null) return list;
    return [...list].sort((x, y) => (kmTo(x.supplier) ?? 9e9) - (kmTo(y.supplier) ?? 9e9));
  };

  const categories = useMemo(() => {
    const m: Record<string, Act4Product[]> = {};
    for (const p of ACT4_PRODUCTS) (m[p.category] ||= []).push(p);
    return m;
  }, []);

  const searchResults = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return null;
    trackSearch(q.trim());
    return byNearest(
      ACT4_PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(needle) ||
          p.desc.toLowerCase().includes(needle) ||
          p.colors.toLowerCase().includes(needle) ||
          (p.supplier === "Phins" ? "phins medical" : "act4").includes(needle)
      )
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, loc]);

  const rotItems = useMemo(() => {
    const cat = categories[rotCat] ?? [];
    const feat = cat.filter((p) => p.featured);
    return (feat.length >= 4 ? feat : [...feat, ...cat.filter((p) => !p.featured)]).slice(0, 8);
  }, [rotCat, categories]);

  /* closest-to-you strip — the boss's front page rule: trending + near */
  const closest = useMemo(() => {
    const anyLoc = loc.lat !== null || loc.zone !== null;
    const pool = anyLoc ? byNearest(ACT4_PRODUCTS) : ACT4_PRODUCTS.filter((p) => p.featured);
    return pool.slice(0, 8);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loc]);

  const cartCount = cart.reduce((s, l) => s + l.qty, 0);
  const cartTotal = cart.reduce((s, l) => {
    const p = ACT4_PRODUCTS.find((x) => x.id === l.id);
    return s + (p ? p.price * l.qty : 0);
  }, 0);
  const cartSuppliers = Array.from(
    new Set(cart.map((l) => ACT4_PRODUCTS.find((x) => x.id === l.id)?.supplier).filter(Boolean))
  ) as SupplierKey[];

  const addToCart = (id: string) => {
    const p = ACT4_PRODUCTS.find((x) => x.id === id);
    if (p) trackProductClick(p);
    setCart((c) => {
      const found = c.find((l) => l.id === id);
      return found ? c.map((l) => (l.id === id ? { ...l, qty: l.qty + 1 } : l)) : [...c, { id, qty: 1 }];
    });
  };
  const orderDirect = (p: Act4Product) => trackProductClick(p);
  const openCategory = (cat: string) => {
    setView(cat);
    setCatFilter("");
    trackSearch(`${CATEGORY_TITLE[cat]} category browsing`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const setQty = (id: string, qty: number) =>
    setCart((c) => (qty <= 0 ? c.filter((l) => l.id !== id) : c.map((l) => (l.id === id ? { ...l, qty } : l))));

  /* card — shared by rotation, closest strip, category pages, search */
  const Card = ({ p, compact }: { p: Act4Product; compact?: boolean }) => {
    const km = kmTo(p.supplier);
    const isSpot = spotlight === p.id;
    const probeRef = useCardDwell(p.id); // silent dwell + on-screen registry
    return (
      <article ref={probeRef} className={`glass glass-top card-neon group flex w-full flex-col overflow-hidden rounded-2xl ${isSpot ? "ring-2 ring-violet-500 shadow-[0_0_35px_rgba(139,92,246,.5)]" : ""}`}>
        <div className="relative aspect-square overflow-hidden bg-white/[0.03]">
          <Image
            src={p.img}
            alt={p.name}
            fill
            sizes="(max-width: 640px) 70vw, (max-width: 1024px) 33vw, 22vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <SupplierGlow supplier={p.supplier} />
          {p.featured && !compact && (
            <span className="absolute left-2 top-2 z-10 rounded-full bg-violet-600/80 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-white">
              Trending
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-3">
          <h3 className="line-clamp-2 text-sm font-bold leading-snug">{p.name}</h3>
          {!compact && <p className="mt-1 line-clamp-2 text-[11px] text-muted-foreground">{p.desc}</p>}
          <p className="mt-2 text-base font-extrabold text-emerald-500">{fcfa(p.price)}</p>
          <p className="mt-1 flex flex-wrap items-center gap-1 text-[10px] text-muted-foreground">
            <MapPin className="h-2.5 w-2.5 shrink-0" />
            {km !== null ? `≈ ${km < 10 ? km.toFixed(1) : Math.round(km)} km · ` : ""}
            {SUPPLIERS[p.supplier].label}
            {loc.zone ? ` · ${loc.zone.days}` : ""}
          </p>
          <div className="mt-3 flex gap-2">
            <button
              onClick={() => addToCart(p.id)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-2 text-xs font-semibold transition-colors hover:bg-white/[0.09]"
              aria-label={`Add ${p.name} to cart`}
            >
              <ShoppingCart className="h-3.5 w-3.5" /> Add
            </button>
            <a
              href={waLink(`Hello ${ACT4.name}! 👋 I want to place an order: ${p.name} — ${fcfa(p.price)}.`)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => orderDirect(p)}
              className="flex items-center justify-center rounded-lg bg-[#25D366] px-2.5 py-2 text-xs font-bold text-white transition-transform hover:-translate-y-0.5"
              aria-label={`Order ${p.name} on WhatsApp`}
            >
              Order
            </a>
          </div>
        </div>
      </article>
    );
  };

  if (entrance === "wait") return null;

  const nearestStock = (["ACT4", "Phins"] as SupplierKey[])
    .map((s) => ({ s, km: kmTo(s) }))
    .sort((a, b) => (a.km ?? 9e9) - (b.km ?? 9e9))[0];

  const viewList = (categories[view] ?? []).filter((p) =>
    !catFilter.trim() ||
    `${p.name} ${p.desc} ${p.colors}`.toLowerCase().includes(catFilter.trim().toLowerCase())
  );

  return (
    <div>
      {entrance === "show" && <MallEntrance onDone={markSeen} />}

      <style>{`
        @keyframes act4-ring { to { transform: rotate(360deg); } }
        @keyframes act4-glow-act4 { 0%,100%{ color:#c4b5fd; text-shadow:0 0 6px rgba(167,139,250,.8),0 0 14px rgba(249,168,212,.4); border-color:rgba(167,139,250,.5) }
          50%{ color:#f9a8d4; text-shadow:0 0 8px rgba(249,168,212,.9),0 0 16px rgba(96,165,250,.5); border-color:rgba(249,168,212,.6) } }
        @keyframes act4-glow-phins { 0%,100%{ color:#6ee7b7; text-shadow:0 0 6px rgba(52,211,153,.8),0 0 14px rgba(34,211,238,.4); border-color:rgba(52,211,153,.5) }
          50%{ color:#22d3ee; text-shadow:0 0 8px rgba(34,211,238,.9),0 0 16px rgba(110,231,183,.5); border-color:rgba(34,211,238,.6) } }
        @keyframes act4-owner-glow { 0%,100%{ opacity:.85; filter:drop-shadow(0 0 6px currentColor) } 50%{ opacity:1; filter:drop-shadow(0 0 14px currentColor) } }
        @keyframes act4-wa-pulse { 0%{ box-shadow:0 0 0 0 rgba(37,211,102,.45) } 70%{ box-shadow:0 0 0 16px rgba(37,211,102,0) } 100%{ box-shadow:0 0 0 0 rgba(37,211,102,0) } }
        .glow-act4 { animation: act4-glow-act4 3.2s ease-in-out infinite; }
        .glow-phins { animation: act4-glow-phins 3.2s ease-in-out infinite; }
        .owner-glow { animation: act4-owner-glow 3.2s ease-in-out infinite; }
        .act4-logo-ring { background: conic-gradient(from 0deg, #f9a8d4, #a78bfa, #60a5fa, #22d3ee, #f9a8d4);
          animation: act4-ring 7s linear infinite; }
        .act4-wa-float { animation: act4-wa-pulse 2.4s ease-out infinite; }
        @keyframes act4-fade { from { opacity:0; transform:translateY(10px) } to { opacity:1; transform:none } }
        .rot-in { animation: act4-fade .5s ease both; }
      `}</style>

      {/* ── hero: round logo + welcome + both owners glowing ── */}
      <div className="relative overflow-hidden rounded-3xl border border-white/[0.09] bg-white/[0.02] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-14 -top-20 h-52 w-52 rounded-full bg-[radial-gradient(circle,rgba(167,139,250,.35),transparent_65%)] blur-3xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="relative h-24 w-24 shrink-0 rounded-full p-[3px] sm:h-28 sm:w-28">
            <div className="act4-logo-ring absolute inset-0 rounded-full" />
            <div className="absolute inset-[3px] overflow-hidden rounded-full bg-[#050509]">
              <Image src="/store/act4-logo.png" alt="ACT4 logo" fill sizes="112px" className="object-cover" priority />
            </div>
            <div className="pointer-events-none absolute inset-0 rounded-full shadow-[0_0_35px_rgba(167,139,250,.45)]" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="eyebrow mb-1">{ACT4.fullName}</p>
            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Welcome to{" "}
              <span className="bg-gradient-to-r from-pink-300 via-violet-400 to-cyan-300 bg-clip-text text-transparent">
                {ACT4.name}
              </span>
            </h1>
            <p className="mt-2 max-w-lg text-sm text-muted-foreground">
              {ACT4.tagline} — {ACT4.welcome}. Your goods come from two houses:
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <span className="owner-glow rounded-full border border-violet-500/40 bg-violet-500/10 px-3 py-1 text-xs font-bold text-violet-400">
                ACT4 — {SUPPLIERS.ACT4.goods} · {SUPPLIERS.ACT4.label}
              </span>
              <span className="owner-glow rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-400">
                Phins — {SUPPLIERS.Phins.goods} · {SUPPLIERS.Phins.label}
              </span>
            </div>
          </div>
        </div>

        {/* location strip — nearest stock first */}
        <div className="relative mt-5 flex flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-xs">
          {loc.zone ? (
            <span className="flex flex-wrap items-center gap-1.5 font-semibold text-cyan-400">
              <MapPin className="h-3.5 w-3.5" />
              Delivering to {loc.zone.name}
              {loc.src === "geo" ? " (detected)" : ""}
              {nearestStock.km !== null && ` — nearest stock: ${nearestStock.s.label} ≈ ${Math.round(nearestStock.km)} km`}
            </span>
          ) : (
            <span className="text-muted-foreground">
              <MapPin className="mr-1 inline h-3.5 w-3.5" />
              Share your location and the shop shows goods closest to you first.
            </span>
          )}
          <button
            onClick={useMyLocation}
            disabled={geoBusy}
            className="rounded-full border border-violet-500/40 bg-violet-500/10 px-3 py-1 font-bold text-violet-300 transition-colors hover:bg-violet-500/20 disabled:opacity-50"
          >
            {geoBusy ? "Locating…" : "📍 Use my location"}
          </button>
          <select
            value={loc.zone?.id ?? ""}
            onChange={(e) => setLoc({ ...loc, zone: e.target.value ? zoneById(e.target.value) ?? null : null, src: "zone" })}
            className="max-w-[240px] rounded-full border border-white/10 bg-background px-3 py-1 text-xs outline-none focus:border-violet-500/60"
            aria-label="Choose delivery zone"
          >
            <option value="">choose zone…</option>
            {DELIVERY_ZONES.map((z) => (
              <option key={z.id} value={z.id}>{z.name}</option>
            ))}
          </select>
          {geoErr && <span className="w-full text-[11px] text-rose-400">{geoErr}</span>}
        </div>
      </div>

      {view === "home" ? (
        <>
          {/* search */}
          <div className="mt-5 relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search the shop — watches, jerseys, stethoscopes…"
              className="w-full rounded-xl border border-white/10 bg-white/[0.03] py-2.5 pl-10 pr-4 text-sm outline-none focus:border-violet-500/60"
            />
          </div>

          {/* search results */}
          {searchResults ? (
            <section className="mt-5">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                {searchResults.length} result{searchResults.length === 1 ? "" : "s"} for “{q}” — nearest stock first
              </h2>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {searchResults.map((p) => <Card key={p.id} p={p} />)}
              </div>
              {searchResults.length === 0 && (
                <p className="mt-8 text-center text-sm text-muted-foreground">
                  Nothing matches “{q}”. Try another word — or tap the WhatsApp button and ask us directly.
                </p>
              )}
            </section>
          ) : (
            <>
              {/* ── trending now — rotates between categories ── */}
              <section
                className="mt-6"
                onMouseEnter={() => setRotPaused(true)}
                onMouseLeave={() => setRotPaused(false)}
                onTouchStart={() => setRotPaused(true)}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="flex items-center gap-2 text-lg font-extrabold">
                    <span className="bg-gradient-to-r from-pink-300 via-violet-400 to-cyan-300 bg-clip-text text-transparent">
                      Trending now
                    </span>
                    <span className="text-sm font-semibold text-muted-foreground">· {CATEGORY_TITLE[rotCat]}</span>
                  </h2>
                  <div className="flex gap-1.5">
                    {CATEGORY_ORDER.map((c) => (
                      <button
                        key={c}
                        onClick={() => setRotCat(c)}
                        aria-label={`Show ${CATEGORY_TITLE[c]}`}
                        className={`h-2 rounded-full transition-all ${rotCat === c ? "w-6 bg-violet-400" : "w-2 bg-white/20 hover:bg-white/40"}`}
                      />
                    ))}
                  </div>
                </div>
                <div key={rotCat} className="rot-in mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {rotItems.map((p) => <Card key={p.id} p={p} />)}
                </div>
              </section>

              {/* ── closest to you — with locations & prices ── */}
              <section className="mt-8">
                <h2 className="flex items-center gap-2 text-lg font-extrabold">
                  <span className="bg-gradient-to-r from-cyan-300 to-emerald-300 bg-clip-text text-transparent">Closest to you</span>
                  <span className="text-xs font-semibold text-muted-foreground">
                    {loc.lat !== null || loc.zone
                      ? "nearest stock points first"
                      : "set your location above to sort by real distance"}
                  </span>
                </h2>
                <div className="rot-in mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {closest.map((p) => <Card key={p.id} p={p} />)}
                </div>
              </section>

              {/* ── category tiles — click one to see ALL of it ── */}
              <section className="mt-8">
                <h2 className="text-lg font-extrabold">Shop by category</h2>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {CATEGORY_ORDER.filter((c) => (categories[c] ?? []).length > 0).map((cat) => {
                    const list = categories[cat];
                    const cover = list.find((p) => p.featured) ?? list[0];
                    const sup = cat === "Other" ? "Phins" : "ACT4";
                    return (
                      <button
                        key={cat}
                        onClick={() => openCategory(cat)}
                        className="glass glass-top card-neon group overflow-hidden rounded-2xl text-left"
                      >
                        <div className="relative aspect-[16/9] overflow-hidden">
                          <Image
                            src={cover.img}
                            alt={CATEGORY_TITLE[cat]}
                            fill
                            sizes="(max-width: 640px) 50vw, 33vw"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                          <span className="absolute bottom-2 left-3 right-3 flex items-center justify-between">
                            <span className="font-display text-sm font-bold text-white">{CATEGORY_TITLE[cat]}</span>
                            <ChevronRight className="h-4 w-4 text-white/80 transition-transform group-hover:translate-x-1" />
                          </span>
                        </div>
                        <div className="flex items-center justify-between px-3 py-2 text-[11px]">
                          <span className="text-muted-foreground">{list.length} item{list.length === 1 ? "" : "s"}</span>
                          <span className={`font-bold ${sup === "Phins" ? "text-emerald-400" : "text-violet-400"}`}>{sup}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            </>
          )}
        </>
      ) : (
        /* ── a category's full shelf — like the old store's category page ── */
        <section className="mt-6">
          <button
            onClick={() => { setView("home"); setSpotlight(null); }}
            className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> All categories
          </button>
          <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-extrabold">
              {CATEGORY_TITLE[view]}
              <span className="ml-2 text-xs font-semibold text-muted-foreground">
                {(categories[view] ?? []).length} items · {(view === "Other" ? "Phins" : "ACT4")} · nearest stock first
              </span>
            </h2>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                placeholder={`Filter ${CATEGORY_TITLE[view]}…`}
                className="w-full rounded-lg border border-white/10 bg-white/[0.03] py-2 pl-8 pr-3 text-xs outline-none focus:border-violet-500/60"
              />
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {viewList.map((p) => (
              <div key={p.id} id={`spot-${p.id}`}>
                <Card p={p} />
              </div>
            ))}
          </div>
          {viewList.length === 0 && (
            <p className="mt-8 text-center text-sm text-muted-foreground">Nothing here matches your filter.</p>
          )}
        </section>
      )}

      {/* floating cart pill — bottom-left */}
      {cartCount > 0 && !cartOpen && !checkout && (
        <button
          onClick={() => setCartOpen(true)}
          className="fixed bottom-6 left-4 z-[70] flex items-center gap-2 rounded-full bg-violet-600 px-4 py-3 text-sm font-bold text-white shadow-[0_8px_30px_rgba(124,58,237,.5)] transition-transform hover:-translate-y-0.5"
        >
          <ShoppingBag className="h-4 w-4" />
          {cartCount} · {fcfa(cartTotal)}
        </button>
      )}

      {/* cart drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/70 sm:items-center sm:p-6" onClick={() => setCartOpen(false)}>
          <div
            className="max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-white/10 bg-card p-5 sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Your cart</h3>
              <button onClick={() => setCartOpen(false)} className="rounded-full p-1.5 hover:bg-muted" aria-label="Close cart">
                <X className="h-4 w-4" />
              </button>
            </div>
            {cartSuppliers.length > 1 && (
              <p className="mt-2 rounded-lg border border-cyan-500/30 bg-cyan-500/[0.06] px-3 py-2 text-[11px] text-cyan-400">
                Two houses in this order — ships from {cartSuppliers.map((s) => SUPPLIERS[s].label).join(" + ")}. One delivery, one transport fee.
              </p>
            )}
            <ul className="mt-4 space-y-3">
              {cart.map((l) => {
                const p = ACT4_PRODUCTS.find((x) => x.id === l.id);
                if (!p) return null;
                return (
                  <li key={l.id} className="flex items-center gap-3">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg">
                      <Image src={p.img} alt={p.name} fill sizes="56px" className="object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{fcfa(p.price)} · {p.supplier}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => setQty(l.id, l.qty - 1)} className="rounded-md border border-white/10 p-1.5 hover:bg-muted" aria-label="Less">
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-5 text-center text-sm font-bold">{l.qty}</span>
                      <button onClick={() => setQty(l.id, l.qty + 1)} className="rounded-md border border-white/10 p-1.5 hover:bg-muted" aria-label="More">
                        <Plus className="h-3 w-3" />
                      </button>
                      <button onClick={() => setQty(l.id, 0)} className="rounded-md p-1.5 text-rose-500 hover:bg-rose-500/10" aria-label="Remove">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 flex justify-between border-t border-white/10 pt-3 text-base">
              <span className="font-bold">Items</span>
              <span className="font-bold text-emerald-500">{fcfa(cartTotal)}</span>
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Transport is added at checkout, from your zone — {loc.zone ? loc.zone.name : "pick it in the next step"}. Coupons apply at checkout too.
            </p>
            <button
              onClick={() => { setCartOpen(false); setCheckout(true); }}
              className="mt-3 w-full rounded-xl bg-violet-600 px-4 py-3 text-sm font-bold uppercase tracking-wide text-white shadow-[0_4px_25px_rgba(124,58,237,.4)] transition-all hover:-translate-y-0.5"
            >
              Checkout — choose destination
            </button>
            <button
              onClick={() => { setCart([]); setCartOpen(false); }}
              className="mt-2 w-full rounded-xl border border-white/10 px-4 py-2 text-xs text-muted-foreground hover:text-foreground"
            >
              Empty cart
            </button>
          </div>
        </div>
      )}

      {/* checkout */}
      {checkout && (
        <CheckoutModal
          cart={cart}
          products={ACT4_PRODUCTS}
          loc={loc}
          setLoc={setLoc}
          onClose={() => setCheckout(false)}
          onDone={() => { setCart([]); setCheckout(false); setSpotlight(null); }}
        />
      )}

      {/* branded WhatsApp float — "Hello ACT4! I want to place an order" */}
      <a
        href={waLink(`Hello ${ACT4.name}! 👋 I want to place an order.`)}
        target="_blank"
        rel="noopener noreferrer"
        className="group fixed bottom-6 right-4 z-[70] flex items-center sm:right-6"
        aria-label="Hello ACT4! I want to place an order on WhatsApp"
      >
        <span className="pointer-events-none mr-3 hidden max-w-0 overflow-hidden whitespace-nowrap rounded-full bg-[#25D366] px-0 py-2 text-xs font-bold text-white opacity-0 shadow-[0_8px_30px_rgba(37,211,102,.4)] transition-all duration-300 group-hover:max-w-[260px] group-hover:px-4 group-hover:opacity-100 sm:block">
          Hello {ACT4.name}! I want to place an order
        </span>
        <span className="act4-wa-float flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_8px_30px_rgba(37,211,102,.45)] transition-transform group-hover:scale-105">
          <WaGlyph className="h-7 w-7" />
        </span>
      </a>
    </div>
  );
}

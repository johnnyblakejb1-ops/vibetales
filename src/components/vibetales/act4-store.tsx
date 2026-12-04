"use client";
// ============================================================
// ACT4 Onlineshop — the store inside /markets.
// Rebuilt in Next.js from the boss's original PHP store:
//   • mall entrance ("WELCOME TO ACT4 — Cameroon's Premier
//     Destination") shown once per session
//   • category chips + search + product grid from the photo scan
//   • cart in localStorage, checkout → WhatsApp order to the
//     order line (Princely Alorge) — no backend needed
// Catalog lives in src/config/act4.ts — edit it to refresh.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ACT4, ACT4_PRODUCTS, type Act4Product } from "@/config/act4";
import {
  Minus, Plus, Search, ShoppingBag, ShoppingCart, Trash2, X,
} from "lucide-react";

const CART_KEY = "act4_cart_v1";
const SEEN_KEY = "act4_intro_seen_v1";

type CartLine = { id: string; qty: number };

const fcfa = (n: number) => n.toLocaleString("en-US") + " XAF";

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

/* ── checkout modal: collects delivery info, hands the order to WhatsApp ── */
function CheckoutModal({
  cart, products, onClose, onDone,
}: {
  cart: CartLine[];
  products: Act4Product[];
  onClose: () => void;
  onDone: () => void;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [region, setRegion] = useState("");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState(ACT4.payments[0]);

  const lines = cart.map((l) => {
    const p = products.find((x) => x.id === l.id);
    return p ? { p, qty: l.qty } : null;
  }).filter(Boolean) as { p: Act4Product; qty: number }[];
  const total = lines.reduce((s, l) => s + l.p.price * l.qty, 0);

  const send = () => {
    const items = lines
      .map((l, i) => `${i + 1}. ${l.qty}× ${l.p.name} — ${fcfa(l.p.price * l.qty)}`)
      .join("\n");
    const msg =
      `Hello ${ACT4.name}! 🛍 New order:\n\n${items}\n\nTOTAL: ${fcfa(total)}\n\n` +
      `Name: ${name || "-"}\nPhone: ${phone || "-"}\n` +
      `Region: ${region || "-"}\nAddress: ${address || "-"}\nPayment: ${payment}`;
    window.open(waLink(msg), "_blank", "noopener");
    onDone();
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-6" onClick={onClose}>
      <div
        className="max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-white/10 bg-card p-5 sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-bold">Checkout — WhatsApp order</h3>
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
          <li className="flex justify-between border-t border-white/10 pt-2 text-base">
            <span className="font-bold">Total</span>
            <span className="font-bold text-emerald-500">{fcfa(total)}</span>
          </li>
        </ul>
        <div className="mt-4 space-y-3">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name *"
            className="w-full rounded-xl border border-white/10 bg-background px-3 py-2.5 text-sm outline-none focus:border-violet-500/60" />
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone / WhatsApp number *" inputMode="tel"
            className="w-full rounded-xl border border-white/10 bg-background px-3 py-2.5 text-sm outline-none focus:border-violet-500/60" />
          <input value={region} onChange={(e) => setRegion(e.target.value)} list="act4-regions" placeholder="Region — e.g. Littoral (Douala)"
            className="w-full rounded-xl border border-white/10 bg-background px-3 py-2.5 text-sm outline-none focus:border-violet-500/60" />
          <datalist id="act4-regions">{ACT4.regions.map((r) => <option key={r} value={r} />)}</datalist>
          <textarea value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Delivery address / landmark (optional)" rows={2}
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
            disabled={!name.trim() || !phone.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-sm font-bold uppercase tracking-wide text-white shadow-[0_4px_25px_rgba(37,211,102,.35)] transition-all hover:-translate-y-0.5 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Send order on WhatsApp
          </button>
          <p className="text-center text-[11px] text-muted-foreground">
            Your order opens in WhatsApp to {ACT4.whatsapp} (Princely Alorge). Nothing is charged here — payment settles with the shop.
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
  const [cat, setCat] = useState<string>("All");
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (raw) setCart(JSON.parse(raw));
    } catch {}
    if (!sessionStorage.getItem(SEEN_KEY)) setEntrance("show");
    else setEntrance("done");
  }, []);
  useEffect(() => {
    if (!mounted.current) return;
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch {}
  }, [cart]);

  const markSeen = () => {
    try { sessionStorage.setItem(SEEN_KEY, "1"); } catch {}
    setEntrance("done");
  };

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(ACT4_PRODUCTS.map((p) => p.category)))],
    []
  );
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return ACT4_PRODUCTS.filter(
      (p) =>
        (cat === "All" || p.category === cat) &&
        (!needle ||
          p.name.toLowerCase().includes(needle) ||
          p.desc.toLowerCase().includes(needle) ||
          p.colors.toLowerCase().includes(needle))
    );
  }, [q, cat]);

  const cartCount = cart.reduce((s, l) => s + l.qty, 0);
  const cartTotal = cart.reduce((s, l) => {
    const p = ACT4_PRODUCTS.find((x) => x.id === l.id);
    return s + (p ? p.price * l.qty : 0);
  }, 0);

  const addToCart = (id: string) =>
    setCart((c) => {
      const found = c.find((l) => l.id === id);
      return found
        ? c.map((l) => (l.id === id ? { ...l, qty: l.qty + 1 } : l))
        : [...c, { id, qty: 1 }];
    });
  const setQty = (id: string, qty: number) =>
    setCart((c) => (qty <= 0 ? c.filter((l) => l.id !== id) : c.map((l) => (l.id === id ? { ...l, qty } : l))));

  const quickOrder = (p: Act4Product) =>
    window.open(
      waLink(`Hello ${ACT4.name}! 👋 I want to order: ${p.name} — ${fcfa(p.price)}.`),
      "_blank", "noopener"
    );

  if (entrance === "wait") return null;

  return (
    <div>
      {entrance === "show" && <MallEntrance onDone={markSeen} />}

      {/* hero */}
      <div className="relative overflow-hidden rounded-3xl border border-white/[0.09] bg-white/[0.02] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-14 -top-20 h-52 w-52 rounded-full bg-[radial-gradient(circle,rgba(167,139,250,.35),transparent_65%)] blur-3xl" />
        <div className="relative">
          <p className="eyebrow mb-2">{ACT4.fullName}</p>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Welcome to{" "}
            <span className="bg-gradient-to-r from-pink-300 via-violet-400 to-cyan-300 bg-clip-text text-transparent">
              {ACT4.name}
            </span>
          </h1>
          <p className="mt-2 max-w-lg text-sm text-muted-foreground">
            {ACT4.tagline} — {ACT4.welcome}. Tap any item to order straight on
            WhatsApp, delivered anywhere in Cameroon.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span className="rounded-full border border-violet-500/40 bg-violet-500/10 px-2.5 py-0.5 font-medium text-violet-400">
              {ACT4_PRODUCTS.length} products live
            </span>
            <span>Order line: Princely Alorge · WhatsApp {ACT4.whatsapp}</span>
          </div>
        </div>
      </div>

      {/* search + categories */}
      <div className="mt-5 space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search the shop — watches, jerseys, earbuds…"
            className="w-full rounded-xl border border-white/10 bg-white/[0.03] py-2.5 pl-10 pr-4 text-sm outline-none focus:border-violet-500/60"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                cat === c
                  ? "border-violet-500/60 bg-violet-500/15 text-violet-300"
                  : "border-white/10 text-muted-foreground hover:text-foreground"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* product grid */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {shown.map((p) => (
          <article
            key={p.id}
            className="glass glass-top card-neon group flex flex-col overflow-hidden rounded-2xl"
          >
            <div className="relative aspect-square overflow-hidden bg-white/[0.03]">
              <Image
                src={p.img}
                alt={p.name}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <span className="absolute left-2 top-2 rounded-full border border-white/10 bg-black/60 px-2 py-0.5 text-[10px] font-semibold text-white/80">
                {p.category}
              </span>
            </div>
            <div className="flex flex-1 flex-col p-3">
              <h3 className="line-clamp-2 text-sm font-bold leading-snug">{p.name}</h3>
              <p className="mt-1 line-clamp-2 text-[11px] text-muted-foreground">{p.desc}</p>
              <p className="mt-2 text-base font-extrabold text-emerald-500">{fcfa(p.price)}</p>
              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => addToCart(p.id)}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-2 text-xs font-semibold transition-colors hover:bg-white/[0.09]"
                  aria-label={`Add ${p.name} to cart`}
                >
                  <ShoppingCart className="h-3.5 w-3.5" /> Add
                </button>
                <a
                  href={waLink(`Hello ${ACT4.name}! 👋 I want to order: ${p.name} — ${fcfa(p.price)}.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center rounded-lg bg-[#25D366] px-2.5 py-2 text-xs font-bold text-white transition-transform hover:-translate-y-0.5"
                  aria-label={`Order ${p.name} on WhatsApp`}
                >
                  Order
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
      {shown.length === 0 && (
        <p className="mt-10 text-center text-sm text-muted-foreground">
          Nothing matches “{q}” in {cat}. Try another word — or search on WhatsApp with the floating button.
        </p>
      )}

      {/* floating cart button */}
      {cartCount > 0 && !cartOpen && !checkout && (
        <button
          onClick={() => setCartOpen(true)}
          className="fixed bottom-24 right-4 z-[70] flex items-center gap-2 rounded-full bg-violet-600 px-4 py-3 text-sm font-bold text-white shadow-[0_8px_30px_rgba(124,58,237,.5)] transition-transform hover:-translate-y-0.5"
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
                      <p className="text-xs text-muted-foreground">{fcfa(p.price)}</p>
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
              <span className="font-bold">Total</span>
              <span className="font-bold text-emerald-500">{fcfa(cartTotal)}</span>
            </div>
            <button
              onClick={() => { setCartOpen(false); setCheckout(true); }}
              className="mt-4 w-full rounded-xl bg-[#25D366] px-4 py-3 text-sm font-bold uppercase tracking-wide text-white shadow-[0_4px_25px_rgba(37,211,102,.35)] transition-all hover:-translate-y-0.5"
            >
              Checkout on WhatsApp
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
          onClose={() => setCheckout(false)}
          onDone={() => { setCart([]); setCheckout(false); }}
        />
      )}

      {/* floating WhatsApp — the old store's wa-float, ported */}
      <a
        href={waLink(`Hello ${ACT4.name}! I want to place an order.`)}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-24 left-4 z-[70] flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_8px_30px_rgba(37,211,102,.4)] transition-transform hover:-translate-y-0.5"
        aria-label="Order on WhatsApp"
      >
        <ShoppingBag className="h-5 w-5" />
      </a>
    </div>
  );
}

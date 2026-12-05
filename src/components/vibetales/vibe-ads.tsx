"use client";
// ============================================================
// VibeAds — the VibeBrain's voice. Mounted once in the root
// layout so it can whisper on every page of the site (except
// /markets itself, /admin and the /write editor — those stay
// clean). Each teaser shows the product the brain believes this
// visitor craves: trending or close to them, with its real
// price and, when a coupon has been earned, the coupon news.
// Manners: never in the first seconds of a page, at most one
// teaser per page, ≥90s between teasers, auto-hides, and if
// the visitor swats two teasers away fast it goes quiet and
// only announces coupons from then on. Every reaction feeds
// the brain (see src/lib/vibe-brain.ts).
// ============================================================
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ACT4 } from "@/config/act4";
import {
  availableCoupons, brainQuiet, isPaydayWindow, lastAdShownAt, pickAd, pickFrame,
  trackAdClick, trackAdDismiss, trackAdImpression,
  trackFrameClick, trackFrameShown, trackPageDwell, trackPageView, trackScrollPause,
  type AdPick, type Coupon, type Frame,
} from "@/lib/vibe-brain";
import { mostVisibleCard } from "@/components/vibetales/card-probe";

const SKIP = ["/markets", "/admin", "/write", "/api"];
const FIRST_DELAY_MS = 9000;   // never jump at the visitor
const BETWEEN_MS = 90000;      // ≥90s between teasers (60s in payday window)
const AUTOHIDE_MS = 30000;     // let the teaser breathe — 30s on screen

export function VibeAds() {
  const pathname = usePathname();
  const [ad, setAd] = useState<(AdPick & { coupon: Coupon | null; frame: Frame }) | null>(null);
  const [leaving, setLeaving] = useState(false);
  const shownAtRef = useRef(0);
  const excludeRef = useRef<string[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const lastPathRef = useRef("");
  const lastAtRef = useRef(0);
  const lastActiveRef = useRef(0); // last scroll/move — timing layer waits for pauses

  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = []; };

  useEffect(() => {
    if (!pathname || SKIP.some((s) => pathname.startsWith(s))) return;

    // report how long the visitor stayed on the previous page —
    // a long stay on a reading route means the story pulled them in
    const now = Date.now();
    const prev = lastPathRef.current;
    if (prev && prev !== pathname) trackPageDwell(prev, now - lastAtRef.current);
    lastPathRef.current = pathname;
    lastAtRef.current = now;

    // feed the brain: what this page is, and whether it's about fashion,
    // electronics, medicine… the words become style signals.
    const t1 = setTimeout(() => {
      const h = Array.from(document.querySelectorAll("h1, h2")).slice(0, 4)
        .map((e) => e.textContent || "").join(" ");
      trackPageView(pathname, document.title, h);
    }, 1200);

    // schedule a teaser — politely, and only when the hand is still.
    // LAYER 4 timing: if they scrolled in the last 4s, wait for a
    // natural pause (up to two 7s deferrals) before speaking.
    const tryShow = (attempt: number) => {
      if (Date.now() - lastActiveRef.current < 4000 && attempt < 2) {
        timers.current.push(setTimeout(() => tryShow(attempt + 1), 7000));
        return;
      }
      const quiet = brainQuiet();
      const between = isPaydayWindow() ? 60000 : BETWEEN_MS;
      const sinceLast = Date.now() - lastAdShownAt();
      if (sinceLast < between) return;
      const coupon = availableCoupons()[0] || null;
      // quiet mode: only speak when there is coupon news
      if (quiet && !coupon) return;
      const pick = pickAd(excludeRef.current);
      if (!pick) return;
      const frame = pickFrame();
      setLeaving(false);
      setAd({ ...pick, coupon, frame });
      shownAtRef.current = Date.now();
      trackAdImpression(pick.product.id);
      trackFrameShown(frame);
      const hide = setTimeout(() => {
        setLeaving(true);
        const gone = setTimeout(() => setAd(null), 350);
        timers.current.push(gone);
        trackAdDismiss(pick.product.id, AUTOHIDE_MS);
      }, AUTOHIDE_MS);
      timers.current.push(hide);
    };
    timers.current.push(setTimeout(() => tryShow(0), FIRST_DELAY_MS));

    return () => { clearTimers(); clearTimeout(t1); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // ── LAYER 1 hardware: scroll velocity. Someone flying down the
  // page who suddenly slows on a card — the eye caught something
  // they didn't choose to want. Name it, report it, move on.
  useEffect(() => {
    lastActiveRef.current = Date.now();
    const st = { fast: false, slowAt: 0, logged: false, y: window.scrollY, t: Date.now(), v: 0 };
    let raf = 0;
    const onScroll = () => {
      lastActiveRef.current = Date.now();
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const now = Date.now();
        const y = window.scrollY;
        const dt = Math.max(16, now - st.t);
        const inst = (Math.abs(y - st.y) / dt) * 1000; // px/s
        st.v = st.v * 0.6 + inst * 0.4;
        if (st.v > 700) { st.fast = true; st.slowAt = 0; }
        else if (st.fast && st.v < 120) {
          if (!st.slowAt) st.slowAt = now;
          else if (!st.logged && now - st.slowAt > 900) {
            const id = mostVisibleCard();
            if (id) { trackScrollPause(id); st.logged = true; }
            st.fast = false;
            st.slowAt = 0;
          }
        }
        st.y = y;
        st.t = now;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [pathname]);

  const dismiss = () => {
    if (!ad) return;
    trackAdDismiss(ad.product.id, Date.now() - shownAtRef.current);
    excludeRef.current = [...excludeRef.current, ad.product.id].slice(-6);
    setAd(null);
  };

  const openShop = () => {
    if (!ad) return;
    trackAdClick(ad.product.id);
    trackFrameClick(ad.frame);
    dismissSilent();
  };

  const dismissSilent = () => setAd(null);

  // direct WhatsApp order straight from the teaser
  const waHref = ad
    ? `https://wa.me/${ACT4.whatsapp}?text=${encodeURIComponent(
        `Hello ${ACT4.name}! 👋 I want to place an order: ${ad.product.name} — ${ad.product.price.toLocaleString("en-US")} XAF.`
      )}`
    : "#";

  if (!ad || !pathname || SKIP.some((s) => pathname.startsWith(s))) return null;

  return (
    <div
      className={`fixed bottom-4 right-4 z-[60] w-[calc(100vw-2rem)] max-w-[340px] transition-all duration-300 sm:bottom-6 sm:right-6 ${
        leaving ? "translate-y-4 opacity-0" : "translate-y-0 opacity-100"
      }`}
      role="complementary"
      aria-label="Shop suggestion"
    >
      <div className="overflow-hidden rounded-2xl border border-violet-500/30 bg-card shadow-[0_12px_50px_rgba(124,58,237,.35)]">
        <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-violet-600/15 to-cyan-500/10 px-3 py-2">
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-violet-300">
            {ACT4.name} picks for you
          </span>
          <button onClick={dismiss} aria-label="Dismiss" className="rounded-full p-1 text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground">
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M1 1l8 8M9 1l-8 8" /></svg>
          </button>
        </div>
        <Link href={`/markets?p=${ad.product.id}`} onClick={openShop} className="flex gap-3 p-3 transition-colors hover:bg-white/[0.04]">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl">
            <Image src={ad.product.img} alt={ad.product.name} fill sizes="80px" className="object-cover" />
          </div>
          <div className="min-w-0 flex-1">
            <p className={`text-[10px] font-bold uppercase tracking-wider ${ad.gap ? "italic text-violet-300" : "text-cyan-400"}`}>
              {ad.gap ? "✨ " : ""}{ad.reason}
            </p>
            {ad.styles && ad.styles.length > 0 && (
              <span className="mt-0.5 inline-block rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-bold text-violet-300">
                🧠 Your vibe: {ad.styles.slice(0, 2).join(" · ")}
              </span>
            )}
            <p className="mt-0.5 line-clamp-1 text-sm font-bold">{ad.product.name}</p>
            <p className="text-sm font-extrabold text-emerald-500">
              {ad.product.price.toLocaleString("en-US")} XAF
              {ad.coupon && <span className="ml-1.5 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-400">−{ad.coupon.pct}% code inside</span>}
            </p>
            <p className="mt-0.5 text-[10px] text-muted-foreground">{ad.product.supplier} · order in one tap →</p>
          </div>
        </Link>
        {/* LAYER 5 — the voice: identity-language or price-language,
            whichever this particular person answers to */}
        <p className="px-3 pb-2 text-[10px] font-semibold text-emerald-400">
          {ad.frame === "identity"
            ? (ad.styles && ad.styles.length > 0
                ? `This ${ad.styles[0]} look says everything about you`
                : "Made for someone with your taste")
            : (ad.coupon
                ? `Your ${ad.coupon.code} code — ${ad.coupon.pct}% off, this week only`
                : `Going at ${ad.product.price.toLocaleString("en-US")} XAF — before it moves`)}
        </p>
        <div className="flex gap-2 px-3 pb-3">
          <Link href={`/markets?p=${ad.product.id}`} onClick={openShop}
            className="flex-1 rounded-lg bg-violet-600 px-3 py-2 text-center text-xs font-bold text-white transition-transform hover:-translate-y-0.5">
            View in shop
          </Link>
          <a href={waHref} target="_blank" rel="noopener noreferrer" onClick={() => { trackAdClick(ad.product.id); trackFrameClick(ad.frame); dismissSilent(); }}
            className="flex items-center rounded-lg bg-[#25D366]/15 px-3 py-2 text-xs font-bold text-[#25D366] transition-colors hover:bg-[#25D366]/25">
            WhatsApp
          </a>
        </div>
        {ad.coupon && (
          <p className="border-t border-white/10 bg-emerald-500/[0.06] px-3 py-2 text-[10px] text-emerald-300">
            🎟 Coupon <b>{ad.coupon.code}</b> ({ad.coupon.pct}% off) unlocked — redeem it at checkout.
          </p>
        )}
      </div>
    </div>
  );
}

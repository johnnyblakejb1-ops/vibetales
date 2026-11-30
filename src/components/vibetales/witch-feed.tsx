"use client";

// ============================================================
// WITCH FEED — the Drama Series section, rebuilt TikTok-style.
// Full-screen vertical snap feed of the old-school witchcraft
// classics. Land on the page: the movie starts playing by
// itself (muted, browser rules). Swipe up: the next one starts.
// Tap for sound, tap again to mute. Official embed only —
// visitors never leave VibeTales.
// ============================================================
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChevronUp, Ghost, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ClassicMovie } from "@/lib/classics";

const YT_EMBED = "https://www.youtube-nocookie.com/embed";

function sendCmd(el: HTMLIFrameElement | null, func: string) {
  try {
    el?.contentWindow?.postMessage(
      JSON.stringify({ event: "command", func, args: [] }),
      "*",
    );
  } catch {
    /* cross-frame messaging unavailable yet */
  }
}

type Mode = "witchy" | "all";

export function WitchFeed({
  witchy,
  all,
}: {
  witchy: ClassicMovie[];
  all: ClassicMovie[];
}) {
  const [mode, setMode] = useState<Mode>("witchy");
  const [active, setActive] = useState(0);
  const [muted, setMuted] = useState(true);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const framesRef = useRef(new Map<number, HTMLIFrameElement>());

  const list = useMemo(
    () => (mode === "witchy" ? witchy : all),
    [mode, witchy, all],
  );

  // re-anchor when switching vault mode
  useEffect(() => {
    setActive(0);
    const el = scrollerRef.current;
    if (el) el.scrollTo({ top: 0 });
  }, [mode]);

  // which slide is on screen — drives autoplay
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const slides = Array.from(scroller.querySelectorAll<HTMLElement>("[data-slide]"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting && e.intersectionRatio >= 0.6) {
            const idx = Number((e.target as HTMLElement).dataset.slide);
            if (!Number.isNaN(idx)) setActive(idx);
          }
        }
      },
      { root: scroller, threshold: [0.6] },
    );
    slides.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [list]);

  // autoplay the active slide, pause the rest
  useEffect(() => {
    framesRef.current.forEach((el, idx) => {
      if (idx === active) {
        sendCmd(el, "playVideo");
        // keep the listener's sound choice across slides
        if (!muted) {
          const t = setTimeout(() => sendCmd(el, "unMute"), 800);
          return () => clearTimeout(t);
        }
      } else {
        sendCmd(el, "pauseVideo");
      }
    });
  }, [active, list, muted]);

  const toggleMute = useCallback(() => {
    const el = framesRef.current.get(active);
    if (muted) sendCmd(el, "unMute");
    else sendCmd(el, "mute");
    setMuted((m) => !m);
  }, [active, muted]);

  return (
    <div className="relative">
      {/* mode switch — witchy vault or everything */}
      <div className="pointer-events-none fixed inset-x-0 top-16 z-40 flex justify-center pt-2">
        <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-white/[0.11] bg-[oklch(0.13_0.03_292/80%)] p-1 shadow-[0_10px_30px_-10px_oklch(0.4_0.2_315/0.6)] backdrop-blur-2xl">
          {(
            [
              { key: "witchy" as Mode, label: "Witchy vault", n: witchy.length },
              { key: "all" as Mode, label: "All classics", n: all.length },
            ]
          ).map((t) => (
            <button
              key={t.key}
              onClick={() => setMode(t.key)}
              className={cn(
                "rounded-full px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider transition-all",
                mode === t.key
                  ? "bg-gradient-to-r from-violet-600 via-fuchsia-600 to-cyan-500 text-white shadow-[0_0_18px_-4px_oklch(0.67_0.26_315/0.9)]"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t.label} · {t.n}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="h-[100dvh] snap-y snap-mandatory overflow-y-scroll overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {list.map((m, i) => {
          const near = Math.abs(i - active) <= 1;
          return (
            <section
              key={`${mode}-${m.videoId}`}
              data-slide={i}
              className="relative flex h-[100dvh] w-full snap-start snap-always items-center justify-center bg-black"
            >
              {/* poster bed — always visible behind the player */}
              <div
                aria-hidden
                className="absolute inset-0 scale-110 opacity-40 blur-2xl saturate-[1.4]"
                style={{ backgroundImage: `url(${m.thumb})`, backgroundSize: "cover", backgroundPosition: "center" }}
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/85" />

              {/* the player — mounted for the active slide and its neighbours */}
              {near ? (
                <iframe
                  ref={(el) => {
                    if (el) framesRef.current.set(i, el);
                    else framesRef.current.delete(i);
                  }}
                  src={`${YT_EMBED}/${m.videoId}?autoplay=${i === active ? 1 : 0}&mute=1&enablejsapi=1&playsinline=1&rel=0&modestbranding=1`}
                  className="absolute inset-0 h-full w-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  title={m.title}
                />
              ) : (
                <button
                  onClick={() => {
                    scrollerRef.current
                      ?.querySelector<HTMLElement>(`[data-slide="${i}"]`)
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="group absolute inset-0 grid place-items-center"
                  aria-label={`Play ${m.title}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={m.thumb}
                    alt=""
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover opacity-60"
                  />
                  <span className="relative grid h-16 w-16 place-items-center rounded-full bg-fuchsia-600/90 text-white shadow-[0_0_40px_-6px_oklch(0.72_0.19_328/0.9)] transition-transform group-hover:scale-110">
                    <Ghost className="h-7 w-7" />
                  </span>
                </button>
              )}

              {/* title card */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-4 pb-28 pt-16 sm:px-8">
                <div className="pointer-events-auto mx-auto flex w-full max-w-2xl items-end justify-between gap-3">
                  <div className="min-w-0">
                    <div className="mb-2 flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full border border-fuchsia-400/40 bg-fuchsia-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-fuchsia-200">
                        {m.group}
                      </span>
                      <span className="rounded-full border border-white/15 bg-black/50 px-2.5 py-0.5 text-[10px] font-semibold text-white/70">
                        {m.studio}
                      </span>
                    </div>
                    <h2 className="font-display text-lg font-extrabold leading-tight text-white sm:text-2xl">
                      {m.title}
                    </h2>
                    {m.cast && (
                      <p className="mt-1 line-clamp-1 text-xs text-white/70">Starring {m.cast}</p>
                    )}
                  </div>
                  <Link
                    href={`/classics/${m.videoId}`}
                    className="shrink-0 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white backdrop-blur transition-colors hover:bg-white/20"
                  >
                    Open movie
                  </Link>
                </div>
              </div>
            </section>
          );
        })}

        {list.length === 0 && (
          <section className="grid h-[100dvh] place-items-center">
            <p className="text-sm text-muted-foreground">The vault is being restocked — check back soon.</p>
          </section>
        )}
      </div>

      {/* sound toggle */}
      <button
        onClick={toggleMute}
        className="fixed bottom-24 right-4 z-50 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur transition-transform hover:scale-110"
        aria-label={muted ? "Turn sound on" : "Mute"}
      >
        {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
      </button>

      {/* swipe hint */}
      <div className="pointer-events-none fixed bottom-24 left-4 z-50 flex items-center gap-2 rounded-full border border-white/15 bg-black/60 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white/80 backdrop-blur">
        <ChevronUp className="h-3.5 w-3.5 animate-bounce" />
        Swipe up — next movie
      </div>
    </div>
  );
}

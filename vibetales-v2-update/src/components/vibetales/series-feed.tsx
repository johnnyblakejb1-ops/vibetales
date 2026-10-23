"use client";

// ============================================================
// Drama Series — the swipe feed.
// Full-screen vertical snap scrolling, TikTok-style, built on the
// site's own series data. The feed watches HOW each episode is read:
//   · finished the episode (or stayed long)  -> next episode, same series
//   · lingered a while                       -> next episode, same series
//   · skipped too fast                       -> a fresh story begins
//   · skipped 2 in a row, twice              -> "pick your series" mode
// Readers can always go back up, or tap Browse to choose a series.
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { series as allSeries, totalMinutes } from "@/content";
import type { Episode, Series } from "@/content/types";
import { useVibe, isUnlocked } from "@/lib/store";
import {
  ArrowLeft,
  ChevronUp,
  Clock,
  Flame,
  Heart,
  LayoutGrid,
  Lock,
  Share2,
  Shuffle,
  X,
} from "lucide-react";

type FeedItem = { key: string; seriesId: string; n: number; fresh?: boolean };

const FAST_SKIP_MS = 5000; // swiped away before really reading
const LONG_DWELL_MS = 15000; // clearly engaged with the text
const LIKES_KEY = "vt_feed_likes";
const POS_KEY = "vt_feed_pos";

function getItem(seriesId: string, n: number, fresh = false): FeedItem {
  return { key: `${seriesId}:${n}:${Math.random().toString(36).slice(2, 7)}`, seriesId, n, fresh };
}

export function SeriesFeed() {
  const unlocked = useVibe((s) => s.unlocked);
  const setProgress = useVibe((s) => s.setProgress);

  const [items, setItems] = useState<FeedItem[]>([]);
  const [activeKey, setActiveKey] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [forcedPicker, setForcedPicker] = useState(false);
  const [likes, setLikes] = useState<string[]>([]);
  const [hint, setHint] = useState("");
  const [copied, setCopied] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const readEndRef = useRef<Map<string, boolean>>(new Map());
  const enterTimeRef = useRef<Map<string, number>>(new Map());
  const skipRef = useRef({ streak: 0, pairs: 0 });
  const itemsRef = useRef<FeedItem[]>([]);
  const activeRef = useRef("");
  const hintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  itemsRef.current = items;
  activeRef.current = activeKey;

  const getSeriesById = useCallback(
    (id: string): Series | undefined => allSeries.find((s) => s.id === id),
    [],
  );

  const canRead = useCallback(
    (s: Series, e: Episode) => !e.premium || isUnlocked(unlocked, s.id),
    [unlocked],
  );

  function showHint(text: string) {
    setHint(text);
    if (hintTimer.current) clearTimeout(hintTimer.current);
    hintTimer.current = setTimeout(() => setHint(""), 2600);
  }

  // ---- the feed algorithm -----------------------------------------------
  // Picks what comes after an episode, based on how it was read.
  const corePredict = useCallback(
    (prev: FeedItem, dwellMs: number, readEnd: boolean, recordSkips: boolean): FeedItem | "PICKER" => {
      const s = getSeriesById(prev.seriesId);
      if (!s) return getItem(allSeries[0].id, 1, true);

      const finished = readEnd || dwellMs >= LONG_DWELL_MS;
      const fast = dwellMs < FAST_SKIP_MS && !readEnd;
      const nextEp = s.episodes.find((e) => e.n === prev.n + 1);

      if (fast) {
        if (recordSkips) {
          skipRef.current.streak += 1;
          if (skipRef.current.streak >= 2) {
            skipRef.current.streak = 0;
            skipRef.current.pairs += 1;
            if (skipRef.current.pairs >= 2) return "PICKER";
            showHint("Not your vibe? A fresh story begins…");
            return freshSeries(prev.seriesId, false);
          }
        }
        return freshSeries(prev.seriesId, false);
      }

      // finished or lingered -> keep pulling episodes of this series
      if (nextEp && canRead(s, nextEp)) return getItem(s.id, nextEp.n);

      // series exhausted -> a new story begins
      return freshSeries(prev.seriesId, true);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [getSeriesById, canRead, unlocked],
  );

  function freshSeries(exceptId: string, announceNew: boolean): FeedItem {
    const pool = allSeries.filter((s) => s.id !== exceptId);
    const pick = pool[Math.floor(Math.random() * pool.length)] ?? allSeries[0];
    const firstReadable = pick.episodes.find((e) => canRead(pick, e)) ?? pick.episodes[0];
    void announceNew;
    return getItem(pick.id, firstReadable.n, true);
  }

  const appendNext = useCallback(
    (prev: FeedItem, dwellMs: number, readEnd: boolean) => {
      const decision = corePredict(prev, dwellMs, readEnd, true);
      if (decision === "PICKER") {
        setForcedPicker(true);
        setPickerOpen(true);
        return;
      }
      setItems((cur) => (cur.some((i) => i.key === decision.key) ? cur : [...cur, decision]));
    },
    [corePredict],
  );

  // ---- mount: build the first two slides -------------------------------
  useEffect(() => {
    try {
      setLikes(JSON.parse(localStorage.getItem(LIKES_KEY) ?? "[]"));
    } catch {
      setLikes([]);
    }

    let start: FeedItem;
    try {
      const saved = JSON.parse(localStorage.getItem(POS_KEY) ?? "null") as
        | { seriesId: string; n: number }
        | null;
      const s = saved ? getSeriesById(saved.seriesId) : undefined;
      const ep = s?.episodes.find((e) => e.n === saved?.n);
      start = s && ep ? getItem(s.id, ep.n) : getItem(allSeries[0].id, 1);
    } catch {
      start = getItem(allSeries[0].id, 1);
    }

    // preload one upcoming slide so the very first swipe always lands somewhere
    const upcoming = corePredict(start, LONG_DWELL_MS, false, false);
    const first: FeedItem[] = [start];
    if (upcoming !== "PICKER") first.push(upcoming);
    setItems(first);
    setActiveKey(start.key);
    enterTimeRef.current.set(start.key, Date.now());
    showHint("Swipe up for the next episode");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- scroll tracking: which slide is on screen, and how it was read --
  const handleScroll = useCallback(() => {
    const el = containerRef.current;
    if (!el || pickerOpen) return;
    const index = Math.round(el.scrollTop / el.clientHeight);
    const key = itemsRef.current[index]?.key ?? "";
    if (!key || key === activeRef.current) return;

    // leaving the previous slide — judge how it was read
    const prevKey = activeRef.current;
    const prev = itemsRef.current.find((i) => i.key === prevKey);
    if (prev) {
      const entered = enterTimeRef.current.get(prevKey) ?? Date.now();
      const dwell = Date.now() - entered;
      const readEnd = readEndRef.current.get(prevKey) ?? false;

      appendNext(prev, dwell, readEnd);

      const s = getSeriesById(prev.seriesId);
      if (s && readEnd) {
        setProgress(s.id, prev.n);
        try {
          localStorage.setItem(POS_KEY, JSON.stringify({ seriesId: prev.seriesId, n: prev.n }));
        } catch {
          // private mode — ignore
        }
      }
    }

    enterTimeRef.current.set(key, Date.now());
    setActiveKey(key);

    // always keep one slide ready below the current one
    const cur = itemsRef.current.find((i) => i.key === key);
    if (cur && index >= itemsRef.current.length - 1) {
      appendNext(cur, LONG_DWELL_MS, false);
    }
  }, [appendNext, getSeriesById, pickerOpen, setProgress]);

  // keyboard support for desktop readers
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      const el = containerRef.current;
      if (!el) return;
      const idx = itemsRef.current.findIndex((i) => i.key === activeRef.current);
      const nextIdx = e.key === "ArrowDown" ? idx + 1 : Math.max(0, idx - 1);
      const target = itemsRef.current[nextIdx];
      if (target) slideRefs.current.get(target.key)?.scrollIntoView({ behavior: "smooth" });
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function markReadEnd(key: string) {
    readEndRef.current.set(key, true);
  }

  // ---- slide helpers -----------------------------------------------------
  function toggleLike(item: FeedItem) {
    const id = `${item.seriesId}:${item.n}`;
    setLikes((cur) => {
      const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
      try {
        localStorage.setItem(LIKES_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  async function share() {
    const url = `${window.location.origin}/series`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "VibeTales", text: "Drama series you swipe — one story at a time.", url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // cancelled
    }
  }

  function choose(seriesId: string) {
    const s = getSeriesById(seriesId);
    if (!s) return;
    skipRef.current = { streak: 0, pairs: 0 };
    setForcedPicker(false);
    setPickerOpen(false);
    const firstReadable = s.episodes.find((e) => canRead(s, e)) ?? s.episodes[0];
    const start = getItem(s.id, firstReadable.n, true);
    const upcoming = corePredict(start, LONG_DWELL_MS, false, false);
    setItems((cur) => {
      const additions = upcoming === "PICKER" ? [start] : [start, upcoming];
      return [...cur, ...additions.filter((a) => !cur.some((c) => c.key === a.key))];
    });
    setTimeout(() => slideRefs.current.get(start.key)?.scrollIntoView({ behavior: "smooth" }), 60);
  }

  // ---- render ------------------------------------------------------------
  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-background" style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}>
      {/* top bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between p-4">
        <Link
          href="/"
          className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-black/50 text-white backdrop-blur transition-colors hover:bg-black/70"
          aria-label="Back to VibeTales"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <span className="pointer-events-none flex items-center gap-1.5 rounded-full border border-white/10 bg-black/50 px-3.5 py-1.5 text-sm font-semibold text-white backdrop-blur">
          <Flame className="h-4 w-4 text-amber-500" /> Drama Series
        </span>
        <button
          onClick={() => {
            setForcedPicker(false);
            setPickerOpen(true);
          }}
          className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-black/50 text-white backdrop-blur transition-colors hover:bg-black/70"
          aria-label="Browse series"
        >
          <LayoutGrid className="h-5 w-5" />
        </button>
      </div>

      {/* transient hint */}
      {hint && (
        <div className="pointer-events-none absolute left-1/2 top-20 z-30 -translate-x-1/2">
          <span className="rounded-full bg-amber-500 px-4 py-1.5 text-xs font-semibold text-black shadow-lg">
            {hint}
          </span>
        </div>
      )}
      {copied && (
        <div className="pointer-events-none absolute left-1/2 top-20 z-30 -translate-x-1/2">
          <span className="rounded-full bg-emerald-500 px-4 py-1.5 text-xs font-semibold text-black shadow-lg">
            Link copied
          </span>
        </div>
      )}

      {/* the feed */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="h-full w-full snap-y snap-mandatory overflow-y-scroll [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item) => {
          const s = getSeriesById(item.seriesId);
          if (!s) return null;
          const ep = s.episodes.find((e) => e.n === item.n);
          if (!ep) return null;
          const liked = likes.includes(`${item.seriesId}:${item.n}`);
          return (
            <div
              key={item.key}
              ref={(el) => {
                if (el) slideRefs.current.set(item.key, el);
                else slideRefs.current.delete(item.key);
              }}
              className="relative h-full w-full snap-start snap-always overflow-hidden"
            >
              {/* backdrop */}
              <div className={`absolute inset-0 bg-gradient-to-br ${s.gradient}`} />
              <div className="absolute inset-0 bg-black/60" />

              <div className="relative flex h-full flex-col">
                {/* episode header */}
                <div className="px-5 pb-3 pt-20">
                  {item.fresh && (
                    <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-amber-500/50 bg-amber-500/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-500">
                      <Flame className="h-3 w-3" /> A fresh story begins
                    </span>
                  )}
                  <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-white/60">
                    {s.title} · Episode {ep.n} of {s.episodes.length}
                  </p>
                  <h1 className="mt-1 text-2xl font-bold leading-tight text-white sm:text-3xl">
                    {ep.title}
                  </h1>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-white/60">
                    <Clock className="h-3.5 w-3.5" /> {ep.minutes} min read
                    {!canRead(s, ep) && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/50 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-500">
                        <Lock className="h-3 w-3" /> Premium
                      </span>
                    )}
                  </p>
                </div>

                {/* episode text (inner scroll -> reaching the bottom marks "finished") */}
                <div
                  className="flex-1 overflow-y-auto px-5 pb-32 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                  onScroll={(e) => {
                    const el = e.currentTarget;
                    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 28) markReadEnd(item.key);
                  }}
                >
                  <div className="mx-auto max-w-xl space-y-4">
                    <p className="whitespace-pre-line font-serif text-[15.5px] leading-7 text-white/90">
                      {ep.body}
                    </p>
                    <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-rose-400">
                        Cliffhanger
                      </p>
                      <p className="mt-1 text-sm font-medium text-white/90">{ep.hook}</p>
                    </div>
                    <p className="pb-2 text-center text-[11px] text-white/40">
                      You reached the end — swipe up to continue
                    </p>
                  </div>
                </div>

                {/* bottom info + progress dots */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/70 to-transparent px-5 pb-6 pt-10">
                  <div className="flex items-center gap-2">
                    {s.episodes.map((e) => (
                      <span
                        key={e.n}
                        className={`h-1 rounded-full transition-all ${
                          e.n === ep.n ? "w-6 bg-amber-500" : "w-2 bg-white/25"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-2 flex items-center gap-2 text-xs font-semibold text-white/85">
                    {s.title}
                    <span className="font-normal text-white/50">
                      · swipe up for {ep.n < s.episodes.length ? "the next episode" : "a new story"}
                    </span>
                  </p>
                </div>
              </div>

              {/* right action rail */}
              <div className="absolute bottom-24 right-3 z-20 flex flex-col items-center gap-4">
                <button
                  onClick={() => toggleLike(item)}
                  className="flex flex-col items-center gap-1 text-white/85 outline-none"
                  aria-label={liked ? "Unlike" : "Like"}
                >
                  <span
                    className={`flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur transition-colors ${
                      liked
                        ? "border-rose-500/60 bg-rose-500/25 text-rose-400"
                        : "border-white/15 bg-black/40 hover:bg-black/60"
                    }`}
                  >
                    <Heart className={`h-5 w-5 ${liked ? 'fill-current' : ""}`} />
                  </span>
                  <span className="text-[10px] font-medium">{liked ? "Loved" : "Love"}</span>
                </button>
                <button
                  onClick={share}
                  className="flex flex-col items-center gap-1 text-white/85 outline-none"
                  aria-label="Share"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/40 backdrop-blur transition-colors hover:bg-black/60">
                    <Share2 className="h-5 w-5" />
                  </span>
                  <span className="text-[10px] font-medium">Share</span>
                </button>
              </div>

              {/* swipe-up nudge for the first episode */}
              {item.n === 1 && !item.fresh && activeKey === item.key && (
                <div className="pointer-events-none absolute bottom-28 left-1/2 z-10 -translate-x-1/2">
                  <ChevronUp className="h-6 w-6 animate-bounce text-white/60" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* series picker */}
      {pickerOpen && (
        <div className="absolute inset-0 z-40 overflow-y-auto bg-background/95 p-5 backdrop-blur">
          <div className="mx-auto max-w-3xl">
            <div className="flex items-center justify-between pt-4">
              <div>
                <h2 className="text-xl font-bold text-white">
                  {forcedPicker ? "Pick a story yourself" : "Choose a series"}
                </h2>
                <p className="mt-1 text-xs text-white/60">
                  {forcedPicker
                    ? "The feed noticed this style is not gripping you — choose what you want."
                    : "Jump straight into any story. The feed remembers where you stop."}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const pick = allSeries[Math.floor(Math.random() * allSeries.length)];
                    choose(pick.id);
                  }}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-black/40 text-white transition-colors hover:bg-black/60"
                  aria-label="Shuffle for me"
                >
                  <Shuffle className="h-5 w-5" />
                </button>
                {!forcedPicker && (
                  <button
                    onClick={() => setPickerOpen(false)}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-black/40 text-white transition-colors hover:bg-black/60"
                    aria-label="Close"
                  >
                    <X className="h-5 w-5" />
                  </button>
                )}
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {allSeries.map((s) => (
                <button
                  key={s.id}
                  onClick={() => choose(s.id)}
                  className="group overflow-hidden rounded-xl border border-white/10 bg-card text-left transition-colors hover:border-amber-500/50"
                >
                  <div className={`relative flex h-28 items-center justify-center bg-gradient-to-br ${s.gradient}`}>
                    <div className="absolute inset-0 bg-black/25" />
                    <Flame className="relative h-8 w-8 text-white/85" />
                  </div>
                  <div className="p-4">
                    <p className="font-semibold text-white">{s.title}</p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-white/60">{s.tagline}</p>
                    <p className="mt-2 flex items-center gap-2 text-[11px] text-white/50">
                      <Clock className="h-3 w-3" /> {totalMinutes(s)} min · {s.episodes.length} episodes
                      {s.episodes.some((e) => e.premium) && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-amber-500">
                          <Lock className="h-2.5 w-2.5" /> has premium
                        </span>
                      )}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

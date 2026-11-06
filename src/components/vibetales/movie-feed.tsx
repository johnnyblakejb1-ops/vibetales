"use client";

// ============================================================
// Drama Series — the MOVIE feed.
// Full-screen vertical swipe through drama episodes (video).
// The feed watches HOW each episode is watched:
//   · watched to the end (or stayed a long while) -> next episode
//   · lingered                                     -> next episode
//   · swiped away too fast                         -> a fresh series begins
//   · skipped 2 in a row, twice                    -> "pick a series" mode
// First visit greets a pointing hand showing the swipe-up gesture.
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getMovie, allMovies, registerMovies } from "@/content/movies";
import type { Movie } from "@/content/movies";
import { useVibe } from "@/lib/store";
import { VibeMark } from "./mark";
import {
  ArrowLeft,
  Clock,
  Flame,
  Heart,
  LayoutGrid,
  Pause,
  Play,
  Pointer,
  Share2,
  Shuffle,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

type FeedItem = { key: string; movieId: string; n: number; fresh?: boolean };

/** Pull the video id out of any YouTube link style (watch, shorts, youtu.be, embed). */
function youTubeId(url: string): string | null {
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{6,})/);
  return m ? m[1] : null;
}

/**
 * Google Drive support: the Owner hosts big video files on their own
 * Drive (shared as "Anyone with the link") and the app plays them from
 * there — no disk space used on the website. Accepts every common
 * Drive link shape: /file/d/<id>/view, open?id=<id>, uc?id=<id>.
 */
function driveFileId(url: string): string | null {
  const m = url.match(
    /drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=download&)?id=)([\w-]{10,})/,
  );
  return m ? m[1] : null;
}

const DRAMA_GRADIENTS = [
  "from-amber-600 to-rose-700",
  "from-indigo-700 to-purple-700",
  "from-emerald-600 to-teal-700",
  "from-rose-600 to-orange-700",
  "from-sky-700 to-indigo-800",
  "from-fuchsia-700 to-rose-700",
];

type DramaApiRow = {
  id: number;
  title: string;
  description: string;
  video_url: string;
};

/** Turn a database drama into a first-class feed series (1 episode). */
function dramaToMovie(r: DramaApiRow): Movie {
  return {
    id: `drama-${r.id}`,
    title: r.title,
    tagline: r.description || "A VibeTales drama.",
    gradient: DRAMA_GRADIENTS[r.id % DRAMA_GRADIENTS.length],
    episodes: [{ n: 1, title: r.title, hook: r.description || "", videoUrl: r.video_url }],
  };
}

const FAST_SKIP_MS = 5000;
const LONG_DWELL_MS = 15000;
const LIKES_KEY = "vt_movie_likes";
const POS_KEY = "vt_movie_pos";

function getItem(movieId: string, n: number, fresh = false): FeedItem {
  return { key: `${movieId}:${n}:${Math.random().toString(36).slice(2, 7)}`, movieId, n, fresh };
}

export function MovieFeed() {
  const setAuthOpen = useVibe((s) => s.setAuthOpen);

  const [items, setItems] = useState<FeedItem[]>([]);
  const [activeKey, setActiveKey] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [forcedPicker, setForcedPicker] = useState(false);
  const [likes, setLikes] = useState<string[]>([]);
  const [hint, setHint] = useState("");
  const [copied, setCopied] = useState(false);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const [coach, setCoach] = useState(true);
  const [progress, setProgress] = useState(0);
  const [ytActive, setYtActive] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<Map<string, HTMLVideoElement>>(new Map());
  const endedRef = useRef<Map<string, boolean>>(new Map());
  const playedRef = useRef<Map<string, number>>(new Map());
  const enterTimeRef = useRef<Map<string, number>>(new Map());
  const skipRef = useRef({ streak: 0, pairs: 0 });
  const itemsRef = useRef<FeedItem[]>([]);
  const activeRef = useRef("");
  const mutedRef = useRef(true);
  const coachTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  itemsRef.current = items;
  activeRef.current = activeKey;
  mutedRef.current = muted;

  function showHint(text: string) {
    setHint(text);
    if (hintTimer.current) clearTimeout(hintTimer.current);
    hintTimer.current = setTimeout(() => setHint(""), 2600);
  }

  // ---- the feed algorithm -----------------------------------------------
  const corePredict = useCallback(
    (prev: FeedItem, dwellMs: number, finishedWatch: boolean, recordSkips: boolean): FeedItem | "PICKER" => {
      const m = getMovie(prev.movieId);
      if (!m) return getItem(allMovies()[0].id, 1, true);

      const fast = dwellMs < FAST_SKIP_MS && !finishedWatch;
      const nextEp = m.episodes.find((e) => e.n === prev.n + 1);

      if (fast) {
        if (recordSkips) {
          skipRef.current.streak += 1;
          if (skipRef.current.streak >= 2) {
            skipRef.current.streak = 0;
            skipRef.current.pairs += 1;
            if (skipRef.current.pairs >= 2) return "PICKER";
            showHint("Not your vibe? Something new begins…");
            return freshMovie(prev.movieId, false);
          }
        }
        return freshMovie(prev.movieId, false);
      }

      // finished or lingered -> keep pulling episodes of this series
      if (nextEp) return getItem(m.id, nextEp.n);

      // series exhausted -> a new series begins
      return freshMovie(prev.movieId, true);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  function freshMovie(exceptId: string, announceNew: boolean): FeedItem {
    void announceNew;
    const all = allMovies();
    const pool = all.filter((m) => m.id !== exceptId);
    const pick = pool[Math.floor(Math.random() * pool.length)] ?? all[0];
    return getItem(pick.id, pick.episodes[0].n, true);
  }

  /** Appends the next item unless the same episode is already near the tail. */
  const appendNext = useCallback(
    (prev: FeedItem, dwellMs: number, finishedWatch: boolean) => {
      const decision = corePredict(prev, dwellMs, finishedWatch, true);
      if (decision === "PICKER") {
        setForcedPicker(true);
        setPickerOpen(true);
        return null;
      }
      let added: FeedItem | null = null;
      setItems((cur) => {
        const tail = cur.slice(-4);
        const exists = tail.some((i) => i.movieId === decision.movieId && i.n === decision.n);
        if (exists) return cur;
        added = decision;
        return [...cur, decision];
      });
      return added;
    },
    [corePredict],
  );

  // ---- play / pause control ----------------------------------------------
  const syncPlayback = useCallback(
    (key: string) => {
      videoRefs.current.forEach((video, k) => {
        if (k === key) {
          video.muted = mutedRef.current;
          const p = video.play();
          if (p && typeof p.catch === "function") p.catch(() => {});
        } else {
          video.pause();
        }
      });
      setPaused(false);
    },
    [],
  );

  // ---- mount: fetch database dramas, then build the first slides ---------
  useEffect(() => {
    let cancelled = false;
    try {
      setLikes(JSON.parse(localStorage.getItem(LIKES_KEY) ?? "[]"));
    } catch {
      setLikes([]);
    }

    (async () => {
      // Owner + writer dramas go first. Offline or empty -> built-ins only.
      try {
        const res = await fetch("/api/dramas", { cache: "no-store" });
        const data = await res.json().catch(() => null);
        const rows: DramaApiRow[] = data?.dramas ?? [];
        if (!cancelled && rows.length > 0) registerMovies(rows.map(dramaToMovie));
      } catch {
        // no internet / not connected — the built-in series still play
      }
      if (cancelled) return;

      let start: FeedItem;
      try {
        const saved = JSON.parse(localStorage.getItem(POS_KEY) ?? "null") as
          | { movieId: string; n: number }
          | null;
        const m = saved ? getMovie(saved.movieId) : undefined;
        const ep = m?.episodes.find((e) => e.n === saved?.n);
        start = m && ep ? getItem(m.id, ep.n) : getItem(allMovies()[0].id, 1);
      } catch {
        start = getItem(allMovies()[0].id, 1);
      }

      const upcoming = corePredict(start, LONG_DWELL_MS, false, false);
      const first: FeedItem[] = [start];
      if (upcoming !== "PICKER") first.push(upcoming);
      setItems(first);
      setActiveKey(start.key);
      enterTimeRef.current.set(start.key, Date.now());

      // the swipe coach — hidden after the first scroll or 6 seconds
      coachTimer.current = setTimeout(() => setCoach(false), 6000);
    })();

    return () => {
      cancelled = true;
      if (coachTimer.current) clearTimeout(coachTimer.current);
      if (hintTimer.current) clearTimeout(hintTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // play the active video whenever it changes
  useEffect(() => {
    if (!activeKey) return;
    syncPlayback(activeKey);
  }, [activeKey, items, syncPlayback]);

  // pause everything when the tab is hidden
  useEffect(() => {
    function onVisibility() {
      if (document.hidden) {
        videoRefs.current.forEach((v) => v.pause());
      } else {
        syncPlayback(activeRef.current);
      }
    }
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [syncPlayback]);

  // ---- scroll tracking ----------------------------------------------------
  const handleScroll = useCallback(() => {
    setCoach(false);
    const el = containerRef.current;
    if (!el || pickerOpen) return;
    const index = Math.round(el.scrollTop / el.clientHeight);
    const key = itemsRef.current[index]?.key ?? "";
    if (!key || key === activeRef.current) return;

    // leaving the previous slide — judge how it was watched
    const prevKey = activeRef.current;
    const prev = itemsRef.current.find((i) => i.key === prevKey);
    if (prev) {
      const entered = enterTimeRef.current.get(prevKey) ?? Date.now();
      const dwell = Date.now() - entered;
      const finished = endedRef.current.get(prevKey) ?? false;
      appendNext(prev, dwell, finished);
      try {
        localStorage.setItem(POS_KEY, JSON.stringify({ movieId: prev.movieId, n: prev.n }));
      } catch {
        // private mode — ignore
      }
    }

    enterTimeRef.current.set(key, Date.now());
    setActiveKey(key);
    setProgress(0);
    setYtActive(null); // leaving a slide stops its YouTube player

    // always keep one slide ready below the current one
    const cur = itemsRef.current.find((i) => i.key === key);
    if (cur && index >= itemsRef.current.length - 1) {
      appendNext(cur, LONG_DWELL_MS, false);
    }
  }, [appendNext, pickerOpen]);

  // ---- video events -------------------------------------------------------
  function onTimeUpdate(key: string, e: React.SyntheticEvent<HTMLVideoElement>) {
    if (key !== activeRef.current) return;
    const v = e.currentTarget;
    playedRef.current.set(key, v.currentTime);
    if (v.duration > 0) setProgress(Math.min(1, v.currentTime / v.duration));
    if (v.duration > 0 && v.currentTime / v.duration >= 0.95) endedRef.current.set(key, true);
  }

  function onEnded(item: FeedItem) {
    endedRef.current.set(item.key, true);
    // make sure the next slide exists, then glide to it
    const index = itemsRef.current.findIndex((i) => i.key === item.key);
    let next = itemsRef.current[index + 1];
    if (!next) {
      const entered = enterTimeRef.current.get(item.key) ?? Date.now();
      appendNext(item, Date.now() - entered, true);
      next = itemsRef.current.find((i) => i.key !== item.key && i.movieId === item.movieId && i.n === item.n + 1)
        ?? itemsRef.current[index + 1];
    }
    if (next) {
      setTimeout(() => {
        videoRefs.current.get(next.key)?.scrollIntoView({ behavior: "smooth" });
      }, 650);
    }
  }

  function togglePlay(key: string) {
    const video = videoRefs.current.get(key);
    if (!video) return;
    if (video.paused) {
      const p = video.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
      setPaused(false);
    } else {
      video.pause();
      setPaused(true);
    }
  }

  function toggleMuted() {
    const next = !muted;
    setMuted(next);
    mutedRef.current = next;
    videoRefs.current.forEach((v, k) => {
      v.muted = next;
      if (k === activeRef.current && !next) {
        const p = v.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      }
    });
  }

  // keyboard support for desktop
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      const el = containerRef.current;
      if (!el) return;
      const idx = itemsRef.current.findIndex((i) => i.key === activeRef.current);
      const nextIdx = e.key === "ArrowDown" ? idx + 1 : Math.max(0, idx - 1);
      const target = itemsRef.current[nextIdx];
      if (target) videoRefs.current.get(target.key)?.scrollIntoView({ behavior: "smooth" });
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // ---- small actions ------------------------------------------------------
  function toggleLike(item: FeedItem) {
    const id = `${item.movieId}:${item.n}`;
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
        await navigator.share({ title: "VibeTales", text: "Drama Series — movies you can't stop watching.", url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // cancelled
    }
  }

  function choose(movieId: string) {
    const m = getMovie(movieId);
    if (!m) return;
    skipRef.current = { streak: 0, pairs: 0 };
    setForcedPicker(false);
    setPickerOpen(false);
    const start = getItem(m.id, m.episodes[0].n, true);
    const upcoming = corePredict(start, LONG_DWELL_MS, false, false);
    setItems((cur) => [...cur, ...(upcoming === "PICKER" ? [start] : [start, upcoming])]);
    setTimeout(() => videoRefs.current.get(start.key)?.scrollIntoView({ behavior: "smooth" }), 80);
  }

  // ---- render ------------------------------------------------------------
  return (
    <div
      className="relative h-[100dvh] w-full overflow-hidden bg-black"
      style={{ paddingTop: "env(safe-area-inset-top)", paddingBottom: "env(safe-area-inset-bottom)" }}
    >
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
          <Flame className="h-4 w-4 text-fuchsia-400" /> Drama Series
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
          <span className="rounded-full btn-gold px-4 py-1.5 text-xs font-bold text-[#241604] shadow-lg">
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

      {/* the swipe coach — a pointing hand shows the gesture once */}
      {coach && !pickerOpen && (
        <div className="pointer-events-none absolute inset-0 z-40 flex flex-col items-center justify-center gap-5 bg-black/45">
          <div className="vt-coach-hand flex h-20 w-20 items-center justify-center rounded-full border border-white/25 bg-white/10 backdrop-blur">
            <Pointer className="h-10 w-10 text-white" />
          </div>
          <p className="rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium text-white backdrop-blur">
            Swipe up for the next movie
          </p>
        </div>
      )}

      {/* the feed */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="h-full w-full snap-y snap-mandatory overflow-y-scroll [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item) => {
          const m = getMovie(item.movieId);
          if (!m) return null;
          const ep = m.episodes.find((e) => e.n === item.n);
          if (!ep) return null;
          const liked = likes.includes(`${item.movieId}:${item.n}`);
          const isActive = activeKey === item.key;
          return (
            <div
              key={item.key}
              className="relative h-full w-full snap-start snap-always overflow-hidden bg-black"
            >
              {/* the episode video — direct file, YouTube or Google Drive */}
              {(() => {
                const drive = driveFileId(ep.videoUrl);
                if (drive) {
                  return (
                    <iframe
                      key={`drive-${item.key}`}
                      src={`https://drive.google.com/file/d/${drive}/preview`}
                      className="absolute inset-0 h-full w-full"
                      allow="autoplay; encrypted-media; fullscreen"
                      allowFullScreen
                      title={ep.title}
                    />
                  );
                }
                const yt = youTubeId(ep.videoUrl);
                if (yt && ytActive === item.key) {
                  return (
                    <iframe
                      key={`yt-${item.key}`}
                      src={`https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
                      className="absolute inset-0 h-full w-full"
                      allow="autoplay; encrypted-media; fullscreen"
                      allowFullScreen
                      title={ep.title}
                    />
                  );
                }
                if (yt) {
                  return (
                    <button
                      onClick={() => setYtActive(item.key)}
                      className="absolute inset-0 cursor-pointer"
                      aria-label={`Play ${ep.title}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`https://i.ytimg.com/vi/${yt}/hqdefault.jpg`}
                        className="absolute inset-0 h-full w-full object-cover"
                        alt=""
                      />
                      <span className="absolute inset-0 m-auto flex h-20 w-20 items-center justify-center rounded-full bg-black/55 backdrop-blur">
                        <Play className="h-10 w-10 text-white" />
                      </span>
                    </button>
                  );
                }
                return (
                  <video
                    ref={(el) => {
                      if (el) videoRefs.current.set(item.key, el);
                      else videoRefs.current.delete(item.key);
                    }}
                    src={ep.videoUrl}
                    className="absolute inset-0 h-full w-full object-cover"
                    playsInline
                    muted={muted}
                    preload={isActive ? "auto" : "metadata"}
                    onTimeUpdate={(e) => onTimeUpdate(item.key, e)}
                    onEnded={() => onEnded(item)}
                    onClick={() => togglePlay(item.key)}
                  />
                );
              })()}

              {/* readable backdrop behind/around the video */}
              <div className={cn("absolute inset-0 -z-10 bg-gradient-to-br", m.gradient)} />

              {/* top + bottom gradients for text legibility */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/70 to-transparent" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/80 to-transparent" />

              {/* tap-to-play indicator */}
              {isActive && paused && (
                <button
                  onClick={() => togglePlay(item.key)}
                  className="absolute inset-0 z-10 flex items-center justify-center"
                  aria-label="Play"
                >
                  <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white/15 backdrop-blur">
                    <Play className="h-10 w-10 text-white" />
                  </span>
                </button>
              )}

              {/* episode title block */}
              <div className="pointer-events-none absolute inset-x-0 top-16 z-20 px-5 pt-2">
                {item.fresh && (
                  <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-amber-500/50 bg-amber-500/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-500">
                    <Flame className="h-3 w-3" /> A new series begins
                  </span>
                )}
                <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-white/65">
                  {m.title}
                  {m.episodes.length > 1
                    ? ` · Episode ${ep.n} of ${m.episodes.length}`
                    : " · A VibeTales drama"}
                </p>
                <h1 className="mt-1 text-2xl font-bold leading-tight text-white sm:text-3xl">
                  {ep.title}
                </h1>
                <p className="mt-1 max-w-md text-xs leading-relaxed text-white/70">{ep.hook}</p>
              </div>

              {/* bottom info + video progress */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-5 pb-20 md:pb-28">
                <div className="h-1 w-full overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-[width] duration-300"
                    style={{ width: `${Math.round((isActive ? progress : 0) * 100)}%` }}
                  />
                </div>
                <p className="mt-2.5 flex items-center gap-2 text-xs font-semibold text-white/85">
                  {m.title}
                  <span className="font-normal text-white/55">
                    · swipe up for {ep.n < m.episodes.length ? "the next episode" : "a new series"}
                  </span>
                </p>
              </div>

              {/* right action rail */}
              <div className="absolute bottom-36 right-3 z-20 flex flex-col items-center gap-4 md:bottom-32">
                <button
                  onClick={toggleMuted}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white backdrop-blur transition-colors hover:bg-black/60"
                  aria-label={muted ? "Turn sound on" : "Mute"}
                >
                  {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                </button>
                <button
                  onClick={() => toggleLike(item)}
                  className="flex flex-col items-center gap-1 text-white/85 outline-none"
                  aria-label={liked ? "Unlike" : "Like"}
                >
                  <span
                    className={cn(
                      "flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur transition-colors",
                      liked
                        ? "border-rose-500/60 bg-rose-500/25 text-rose-400"
                        : "border-white/15 bg-black/40 hover:bg-black/60",
                    )}
                  >
                    <Heart className={cn("h-5 w-5", liked && "fill-current")} />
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
            </div>
          );
        })}
      </div>

      {/* series picker */}
      {pickerOpen && (
        <div className="absolute inset-0 z-50 overflow-y-auto bg-background/95 p-5 backdrop-blur">
          <div className="mx-auto max-w-3xl">
            <div className="flex items-center justify-between pt-4">
              <div>
                <h2 className="text-xl font-bold text-white">
                  {forcedPicker ? "Pick a series yourself" : "Choose a series"}
                </h2>
                <p className="mt-1 text-xs text-white/60">
                  {forcedPicker
                    ? "The feed noticed this style is not gripping you — choose what you want."
                    : "Jump straight into any series. The feed remembers where you stop."}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const all = allMovies();
                    choose(all[Math.floor(Math.random() * all.length)].id);
                  }}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-black/40 text-white transition-colors hover:bg-black/60"
                  aria-label="Surprise me"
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
              {allMovies().map((m: Movie) => {
                const yt = youTubeId(m.episodes[0].videoUrl);
                return (
                <button
                  key={m.id}
                  onClick={() => choose(m.id)}
                  className="group overflow-hidden rounded-xl border border-white/10 bg-card text-left transition-colors hover:border-violet-500/50"
                >
                  <div className={cn("relative flex h-28 items-center justify-center bg-gradient-to-br", m.gradient)}>
                    {yt ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={`https://i.ytimg.com/vi/${yt}/hqdefault.jpg`}
                          className="absolute inset-0 h-full w-full object-cover"
                          alt=""
                        />
                        <div className="absolute inset-0 bg-black/35" />
                      </>
                    ) : (
                      <div className="absolute inset-0 bg-black/25" />
                    )}
                    <VibeMark size={34} orbit={false} glow={false} className="relative" />
                  </div>
                  <div className="p-4">
                    <p className="font-semibold text-white">{m.title}</p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-white/60">{m.tagline}</p>
                    <p className="mt-2 flex items-center gap-2 text-[11px] text-white/50">
                      <Clock className="h-3 w-3" /> {m.episodes.length > 1 ? `${m.episodes.length} episodes` : "VibeTales drama"}
                    </p>
                  </div>
                </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

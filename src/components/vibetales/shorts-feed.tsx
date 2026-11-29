"use client";

// ============================================================
// VibeTales BINGE FEED — the TikTok-style short-drama rail.
//
// · Vertical snap scroll: swipe up for the next episode, swipe
//   down for the previous one. When a drama's finale ends, the
//   algorithm has already picked what serves next.
// · The algorithm (src/lib/feed.ts) eats watch-time, completions
//   and swipe speed, keeps a taste vector over tropes, and ranks
//   every candidate before it is placed in the rail.
// · Everything streams through VibeTales' signed relays — no
//   upstream reference ever reaches the browser.
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type Hls from "hls.js";
import {
  ArrowLeft,
  Check,
  ChevronsUp,
  Copy,
  Loader2,
  MonitorPlay,
  Play,
  RefreshCw,
  Search,
  Volume2,
  VolumeX,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  feedLogComplete,
  feedLogSkip,
  feedLogWatch,
  feedRankCard,
  feedSeenSlugs,
  feedTopTropes,
} from "@/lib/feed";
import { stageMedia, stageWrap, useScreenMode, type ScreenMode } from "@/lib/fit";
import { hevcMseSupported, nativeHlsSupported } from "@/lib/h265";
import {
  ShortsCommentsSheet,
  ShortsSocialButtons,
  useDoubleTapLike,
  useShortSocial,
} from "./shorts-social";
type FeedCard = {
  slug: string;
  id: string;
  title: string;
  eps?: number;
  cover: string;
  trope?: string;
  tropeLabel?: string;
  hint?: number;
};

type FeedItem = { key: string; card: FeedCard; ep: number };

type Episode = { n: number; src: string };
type DramaResp = {
  ok: boolean;
  drama: { slug: string; title: string; description: string; tags: string[]; total: number; cover: string };
  healthy: boolean;
  videoCodec?: "h264" | "hevc" | "unknown";
  episodes: Episode[];
};

const tropesOf = (card: FeedCard): string[] => (card.trope ? [card.trope] : []);

// ------------------------------------------------------------
// One full-screen panel: a playing episode.
// ------------------------------------------------------------
function FeedPanel({
  item,
  index,
  active,
  near,
  muted,
  mode,
  onWatchDelta,
  onEpisodeEnd,
  onRetryNext,
}: {
  item: FeedItem;
  index: number;
  active: boolean;
  near: boolean;
  muted: boolean;
  mode: ScreenMode;
  onWatchDelta: (key: string, slug: string, delta: number) => void;
  onEpisodeEnd: (index: number, finishedDrama: boolean) => void;
  onRetryNext: () => void;
}) {
  const [data, setData] = useState<DramaResp | null>(null);
  const [phase, setPhase] = useState<"idle" | "loading" | "ready" | "error" | "unsupported">("idle");
  const [ep, setEp] = useState(item.ep);
  const [mutedState, setMutedState] = useState(muted);
  const [needsTap, setNeedsTap] = useState(false);
  const [paused, setPaused] = useState(false);
  const [started, setStarted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const social = useShortSocial(item.card.slug, active);
  const watchdogRef = useRef(0);

  const disarmWatchdog = useCallback(() => {
    if (watchdogRef.current) {
      window.clearTimeout(watchdogRef.current);
      watchdogRef.current = 0;
    }
  }, []);

  const codecRef = useRef<"h264" | "hevc" | "unknown">("unknown");
  useEffect(() => {
    codecRef.current = data?.videoCodec ?? "unknown";
  }, [data]);

  const armWatchdog = useCallback(() => {
    disarmWatchdog();
    watchdogRef.current = window.setTimeout(() => {
      // no first frame in 12s — dead mirror or undecodable codec:
      // one fresh mirror resolve, then the honest screen
      setAttempt((a) => a + 1);
      setData(null); // force a fresh mirror resolution on the retry
      if (attempt >= 1) {
        setPhase(codecRef.current === "hevc" ? "unsupported" : "error");
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, 12000);
  }, [disarmWatchdog, attempt]);

  const videoRef = useRef<HTMLVideoElement>(null);
  const lastCtRef = useRef(0);

  // episodes resolve when the panel is at or next to the viewport
  useEffect(() => {
    if ((!active && !near) || data) return;
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPhase((p) => (p === "idle" || p === "loading" ? "loading" : p));
    fetch(`/api/shorts/drama?slug=${encodeURIComponent(item.card.slug)}&r=${attempt > 0 ? 1 : 0}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d: DramaResp) => {
        if (cancelled) return;
        if (d?.ok && Array.isArray(d.episodes) && d.episodes.length > 0) {
          setData(d);
          setPhase("ready");
        } else {
          setPhase("error");
        }
      })
      .catch(() => {
        if (!cancelled) setPhase("error");
      });
    return () => {
      cancelled = true;
    };
  }, [active, near, data, item.card.slug, attempt]);

  const src = data?.episodes.find((e) => e.n === ep)?.src;
  const totalEps = data?.episodes.length ?? 0;

  // attach the stream only while the panel is on screen
  useEffect(() => {
    if (!src || !active) return;
    const video = videoRef.current;
    if (!video) return;
    let dead = false;
    let recovered = false;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let hls: any = null;
    const codec = data?.videoCodec ?? "unknown";

    const tryPlay = () => {
      if (dead) return;
      video.muted = mutedState;
      const p = video.play();
      if (p && typeof p.catch === "function") p.catch(() => setNeedsTap(true));
    };

    // ---- HEVC the browser can't decode: native on Safari, honest panel elsewhere
    if (codec === "hevc" && !hevcMseSupported()) {
      if (nativeHlsSupported()) {
        video.src = src;
        video.addEventListener("loadeddata", () => {
          if (video.videoWidth > 0) {
            disarmWatchdog();
            tryPlay();
          }
        }, { once: true });
        video.addEventListener("playing", () => disarmWatchdog(), { once: true });
        armWatchdog();
        tryPlay();
        return () => {
          dead = true;
          disarmWatchdog();
        };
      }
      setPhase("unsupported");
      return () => {
        dead = true;
      };
    }

    (async () => {
      const mod = await import("hls.js");
      const HlsCtor = mod.default;
      if (dead || !video) return;
      if (HlsCtor.isSupported()) {
        hls = new HlsCtor({ enableWorker: true });
        hls.loadSource(src);
        hls.attachMedia(video);
        hls.on(HlsCtor.Events.MANIFEST_PARSED, tryPlay);
        hls.on(HlsCtor.Events.ERROR, (_e: unknown, d: { fatal?: boolean }) => {
          if (!d?.fatal || dead) return;
          if (!recovered) {
            recovered = true;
            try {
              hls?.recoverMediaError();
              return;
            } catch {
              // fall through to retry path
            }
          }
          setAttempt((a) => a + 1);
          setData(null); // force a fresh mirror resolution on the retry
          if (attempt >= 1) {
            setPhase(codecRef.current === "hevc" ? "unsupported" : "error");
          }
        });
        armWatchdog();
      } else if (video.canPlayType("application/vnd.apple.mpegurl") === "probably") {
        video.src = src;
        video.addEventListener("loadeddata", () => {
          if (video.videoWidth > 0) {
            disarmWatchdog();
            tryPlay();
          }
        }, { once: true });
        video.addEventListener("playing", () => disarmWatchdog(), { once: true });
        armWatchdog();
      } else {
        setPhase("error");
      }
    })();

    return () => {
      dead = true;
      try {
        hls?.destroy();
      } catch {
        // ignore
      }
      disarmWatchdog();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, active, data, armWatchdog, disarmWatchdog]);

  // play / pause with the viewport
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!active) {
      video.pause();
      return;
    }
    if (phase === "ready" && !needsTap) {
      video.muted = mutedState;
      const p = video.play();
      if (p && typeof p.catch === "function") p.catch(() => setNeedsTap(true));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, phase]);

  // muted is a feed-wide state
  useEffect(() => {
    setMutedState(muted);
    const video = videoRef.current;
    if (!video) return;
    video.muted = muted;
    if (!muted && active) {
      const p = video.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [muted]);

  function onTimeUpdate(e: React.SyntheticEvent<HTMLVideoElement>) {
    const v = e.currentTarget;
    if (v.duration > 0) setProgress(Math.min(1, v.currentTime / v.duration));
    const delta = v.currentTime - lastCtRef.current;
    lastCtRef.current = v.currentTime;
    if (delta > 0 && delta < 3) onWatchDelta(item.key, item.card.slug, delta);
  }

  function onEnded() {
    const finished = totalEps === 0 || ep >= totalEps;
    onEpisodeEnd(index, finished);
    if (!finished) {
      setEp((c) => c + 1);
      setProgress(0);
      lastCtRef.current = 0;
    }
  }

  function activate() {
    setNeedsTap(false);
    const v = videoRef.current;
    if (!v) return;
    v.muted = mutedState;
    const p = v.play();
    if (p && typeof p.catch === "function") p.catch(() => setNeedsTap(true));
  }

  function togglePanelMute() {
    setMutedState((m) => !m);
    const v = videoRef.current;
    if (!v) return;
    v.muted = !mutedState;
    if (mutedState) {
      const p = v.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    }
  }

  const showPlayGate = active && phase === "ready" && (needsTap || (paused && started));

  function togglePanelPlay() {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      const p = v.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    } else {
      v.pause();
    }
  }

  // TikTok tap language: single tap = play/pause, double tap = like
  const onVideoTap = useDoubleTapLike(social.like, togglePanelPlay);

  // "Open it in Safari" escape hatch — copies this drama's link so the
  // viewer can paste it into a browser that can decode more formats.
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<number | null>(null);
  useEffect(() => {
    return () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    };
  }, []);
  function copyDramaLink() {
    try {
      void navigator.clipboard.writeText(`${window.location.origin}/shorts/${item.card.slug}`);
      setCopied(true);
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard blocked — nothing graceful left to do here
    }
  }

  return (
    <section
      data-idx={index}
      className="relative h-[100dvh] w-full shrink-0 snap-start snap-always overflow-hidden bg-black"
    >
      {/* the 9:16 stage — poster always; video only near the viewport */}
      <div className={stageWrap(mode)}>
        <img
          src={item.card.cover}
          alt=""
          className={cn(
            "bg-black",
            stageMedia(mode),
            started ? "opacity-0" : "opacity-80",
          )}
        />
        {(near || active) && src && (
          <video
            ref={videoRef}
            className={stageMedia(mode)}
            playsInline
            muted={mutedState}
            preload="auto"
            onTimeUpdate={onTimeUpdate}
            onEnded={onEnded}
            onPlaying={() => {
              disarmWatchdog();
              setStarted(true);
              setPaused(false);
              setNeedsTap(false);
            }}
            onPause={() => setPaused(true)}
            onClick={onVideoTap}
          />
        )}
      </div>

      {/* legibility scrims */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/70 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

      {/* tap to play */}
      {showPlayGate && (
        <button
          onClick={activate}
          className="absolute inset-0 z-10 flex items-center justify-center"
          aria-label="Play episode"
        >
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white/15 backdrop-blur">
            <Play className="h-10 w-10 text-white" />
          </span>
        </button>
      )}

      {/* loading / error */}
      {active && phase === "loading" && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-black/45">
          <Loader2 className="h-8 w-8 animate-spin text-fuchsia-400" />
          <p className="text-sm text-white/75">Rolling the next story…</p>
        </div>
      )}
      {active && phase === "error" && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-black/80 px-6 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-fuchsia-500/30 bg-fuchsia-500/10">
            <MonitorPlay className="h-6 w-6 text-fuchsia-300" />
          </span>
          <p className="max-w-xs text-sm leading-relaxed text-white/85">
            This one won&apos;t play here — this browser can&apos;t reach or decode its
            stream. Open VibeTales in <span className="font-bold">Safari</span> to
            watch it — Safari plays formats other browsers can&apos;t.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={copyDramaLink}
              className="flex items-center gap-2 rounded-full bg-fuchsia-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-fuchsia-500"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "Link copied!" : "Copy link for Safari"}
            </button>
            <button
              onClick={() => {
                setPhase("loading");
                setAttempt((a) => a + 1);
                setData(null);
              }}
              className="flex items-center gap-2 rounded-full border border-white/20 bg-black/50 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-black/70"
            >
              <RefreshCw className="h-4 w-4" /> Retry
            </button>
            <button
              onClick={onRetryNext}
              className="flex items-center gap-2 rounded-full border border-white/20 bg-black/50 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-black/70"
            >
              Skip it <ChevronsUp className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
      {active && phase === "unsupported" && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-black/80 px-6 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-fuchsia-500/30 bg-fuchsia-500/10">
            <MonitorPlay className="h-6 w-6 text-fuchsia-300" />
          </span>
          <p className="max-w-xs text-sm leading-relaxed text-white/85">
            This drama streams in HEVC — a format this browser can&apos;t decode.
            Open VibeTales in <span className="font-bold">Safari</span> to watch it,
            or swipe up for the next story.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={copyDramaLink}
              className="flex items-center gap-2 rounded-full border border-white/20 bg-black/50 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-black/70"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "Link copied!" : "Copy link for Safari"}
            </button>
            <button
              onClick={onRetryNext}
              className="flex items-center gap-2 rounded-full bg-fuchsia-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-fuchsia-500"
            >
              Skip it <ChevronsUp className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* top gradient bar sits inside every panel */}
      <div className="absolute inset-x-0 top-0 z-30 flex items-center justify-between p-4">
        <span className="pointer-events-none max-w-[52%] truncate rounded-full border border-white/10 bg-black/45 px-3 py-1.5 text-[13px] font-semibold text-white backdrop-blur">
          {item.card.title}
        </span>
        <span className="pointer-events-none flex h-9 items-center rounded-full border border-white/10 bg-black/45 px-3 text-xs font-semibold text-white/85 backdrop-blur">
          {totalEps > 0 ? `Ep ${ep}/${totalEps}` : "Ep " + ep}
        </span>
      </div>

      {/* bottom meta + progress */}
      <div className="absolute inset-x-0 bottom-0 z-20 px-5 pb-24">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            {item.card.tropeLabel && (
              <span className="mb-2 inline-block rounded-full border border-fuchsia-400/30 bg-fuchsia-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-fuchsia-200 backdrop-blur">
                {item.card.tropeLabel}
              </span>
            )}
            <h2 className="truncate text-lg font-bold text-white">
              Episode {ep}
              {totalEps > 0 ? ` of ${totalEps}` : ""}
            </h2>
            <p className="mt-0.5 line-clamp-1 text-xs text-white/65">
              {ep < totalEps ? "Next episode rolls automatically" : "The finale — algo picks your next story"}
            </p>
          </div>
        </div>
        <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/20">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-[width] duration-300"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>
      </div>

      {/* right rail */}
      <div className="absolute bottom-32 right-3 z-30 flex flex-col items-center gap-3">
        <button
          onClick={togglePanelMute}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white backdrop-blur transition-colors hover:bg-black/60"
          aria-label={mutedState ? "Turn sound on" : "Mute"}
        >
          {mutedState ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </button>
        {/* likes + comments — TikTok style (fetches only when near the viewport) */}
        {(near || active) && <ShortsSocialButtons slug={item.card.slug} social={social} />}
        <FitButton />
        <Link
          href={`/shorts/${item.card.slug}`}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white backdrop-blur transition-colors hover:bg-black/60"
          aria-label={`Open ${item.card.title} — full player`}
          title="Open the full player"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <path d="M10 9l5 3-5 3z" fill="currentColor" stroke="none" />
          </svg>
        </Link>
        <SwipeNextButton />
      </div>

      {/* comments sheet */}
      <ShortsCommentsSheet slug={item.card.slug} open={social.sheetOpen} onClose={social.closeSheet} />
    </section>
  );
}

// fit + swipe controls live inside each panel but act feed-wide
// (useScreenMode syncs every hook instance through a window event)

function FitButton() {
  const { mode, toggleMode } = useScreenMode();
  return (
    <button
      onClick={toggleMode}
      className="relative flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white backdrop-blur transition-colors hover:bg-black/60"
      aria-label={mode === "916" ? "Fill the whole screen (crop edges)" : "Back to the 9:16 TikTok stage"}
      title={mode === "916" ? "Screen size: 9:16 stage — tap for Full" : "Screen size: Full — tap for 9:16 stage"}
    >
      <span className="text-[10px] font-extrabold tracking-tight">{mode === "916" ? "9:16" : "FULL"}</span>
    </button>
  );
}

function SwipeNextButton() {
  return (
    <button
      onClick={() => {
        const feed = document.getElementById("vt-feed-scroll");
        if (!feed) return;
        feed.scrollBy({ top: feed.clientHeight, behavior: "smooth" });
      }}
      className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white backdrop-blur transition-colors hover:bg-black/60"
      aria-label="Next episode"
    >
      <ChevronsUp className="h-5 w-5" />
    </button>
  );
}

// ------------------------------------------------------------
// The feed itself.
// ------------------------------------------------------------
export function ShortsFeed() {
  const [items, setItems] = useState<FeedItem[]>([]);
  const [active, setActive] = useState(0);
  const [muted, setMuted] = useState(true);
  const [booting, setBooting] = useState(true);
  const { mode } = useScreenMode();

  const containerRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<FeedItem[]>([]);
  const poolRef = useRef<FeedCard[]>([]);
  const busyRef = useRef(false);
  const activeRef = useRef(0);
  const prevActiveRef = useRef(0);
  const dwellRef = useRef(Date.now());
  const skipStreakRef = useRef(0);
  const watchRef = useRef<Record<string, number>>({});
  const seqRef = useRef(0);

  itemsRef.current = items;
  activeRef.current = active;

  // ---- candidate pool ----
  const fetchPool = useCallback(async (): Promise<FeedCard[]> => {
    try {
      const res = await fetch("/api/shorts/queue", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ seen: feedSeenSlugs(), weights: feedTopTropes(), limit: 40 }),
        cache: "no-store",
      });
      const d = (await res.json()) as { ok?: boolean; items?: FeedCard[] };
      return Array.isArray(d?.items) ? d.items : [];
    } catch {
      return [];
    }
  }, []);

  /** Rank the pool with the taste vector and place the best N on the rail. */
  const appendFromPool = useCallback((n: number): number => {
    const st = itemsRef.current;
    const taken = new Set(st.map((it) => it.card.slug));
    const pool = poolRef.current.filter((c) => !taken.has(c.slug));
    if (!pool.length) return 0;
    const recentSeen = new Set(feedSeenSlugs(40));
    const ranked = pool
      .map((c) => ({ c, s: feedRankCard(c, recentSeen) + (c.hint ?? 0) / 8 }))
      .sort((a, b) => b.s - a.s)
      .slice(0, n);
    const additions = ranked.map(({ c }) => ({
      key: `${c.slug}#${++seqRef.current}`,
      card: c,
      ep: 1,
    }));
    const used = new Set(additions.map((a) => a.card.slug));
    poolRef.current = poolRef.current.filter((c) => !used.has(c.slug));
    setItems((cur) => [...cur, ...additions]);
    return additions.length;
  }, []);

  /** Replace the panel at `atIdx` with the best-ranked unseen candidate. */
  const promoteBestAt = useCallback(
    (atIdx: number) => {
      const st = itemsRef.current;
      if (atIdx < 0 || atIdx >= st.length) return;
      const recentSeen = new Set(feedSeenSlugs(40));
      const taken = new Set(st.map((it) => it.card.slug));
      const pool = poolRef.current.filter((c) => !taken.has(c.slug));
      if (!pool.length) return;
      const best = [...pool]
        .map((c) => ({ c, s: feedRankCard(c, recentSeen) + (c.hint ?? 0) / 8 }))
        .sort((a, b) => b.s - a.s)[0];
      poolRef.current = poolRef.current.filter((c) => c.slug !== best.c.slug);
      setItems((cur) =>
        cur.map((it, i) =>
          i === atIdx ? { key: `${best.c.slug}#${++seqRef.current}`, card: best.c, ep: 1 } : it,
        ),
      );
    },
    [],
  );

  const topUp = useCallback(
    async (n: number): Promise<number> => {
      if (busyRef.current) return 0;
      busyRef.current = true;
      try {
        let pool = poolRef.current;
        if (pool.length < n) {
          const fresh = await fetchPool();
          const known = new Set<string>();
          for (const it of itemsRef.current) known.add(it.card.slug);
          pool = [...poolRef.current, ...fresh.filter((c) => !known.has(c.slug))];
          poolRef.current = pool;
        }
        return appendFromPool(n);
      } finally {
        busyRef.current = false;
      }
    },
    [appendFromPool, fetchPool],
  );

  // ---- boot: build the first rail ----
  useEffect(() => {
    let dead = false;
    (async () => {
      const first = await topUp(8);
      if (!dead && first === 0) {
        // one gentle retry on a cold cache
        setTimeout(async () => {
          if (dead) return;
          await topUp(8);
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setBooting(false);
        }, 2500);
      } else if (!dead) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setBooting(false);
      }
    })();
    return () => {
      dead = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- viewport tracking ----
  useEffect(() => {
    const root = containerRef.current;
    if (!root || items.length === 0) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          if (en.isIntersecting && en.intersectionRatio >= 0.55) {
            const idx = Number((en.target as HTMLElement).dataset.idx);
            if (Number.isFinite(idx)) setActive(idx);
          }
        }
      },
      { root, threshold: [0.55] },
    );
    root.querySelectorAll("[data-idx]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items.length]);

  // flush watch-time bookkeeping for a panel
  const flushPanel = useCallback((idx: number) => {
    const it = itemsRef.current[idx];
    if (!it) return;
    const acc = watchRef.current[it.key] ?? 0;
    if (acc >= 1) {
      feedLogWatch(it.card.slug, tropesOf(it.card), acc);
      watchRef.current[it.key] = 0;
    }
  }, []);

  // ---- the algorithm reacts to every move ----
  useEffect(() => {
    const prev = prevActiveRef.current;
    if (prev === active) return;
    flushPanel(prev);
    const movedForward = active > prev;
    const left = itemsRef.current[prev];
    if (left && movedForward) {
      const dwell = (Date.now() - dwellRef.current) / 1000;
      if (dwell < 6) {
        feedLogSkip(left.card.slug, tropesOf(left.card), dwell);
        skipStreakRef.current += 1;
        if (skipStreakRef.current >= 2 && itemsRef.current[active + 1]) {
          // two fast bails in a row — swap what comes next, the algo heard you
          promoteBestAt(active + 1);
          skipStreakRef.current = 0;
        }
      } else {
        skipStreakRef.current = 0;
      }
    }
    dwellRef.current = Date.now();
    prevActiveRef.current = active;
    // keep the rail stocked
    if (itemsRef.current.length - active < 5) void topUp(10);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  // ---- episode end: signals + auto-advance ----
  const handleEpisodeEnd = useCallback(
    (index: number, finishedDrama: boolean) => {
      const it = itemsRef.current[index];
      if (!it) return;
      const acc = watchRef.current[it.key] ?? 0;
      feedLogComplete(it.card.slug, tropesOf(it.card), finishedDrama);
      if (acc > 0) watchRef.current[it.key] = 0;
      if (finishedDrama) {
        // the finale — the algorithm already knows the next serve
        flushPanel(index);
        void (async () => {
          await topUp(10);
          promoteBestAt(index + 1);
          const root = containerRef.current;
          if (root && index + 1 < itemsRef.current.length) {
            root.scrollTo({ top: (index + 1) * root.clientHeight, behavior: "smooth" });
          }
        })();
      }
    },
    [flushPanel, promoteBestAt, topUp],
  );

  const onWatchDelta = useCallback((key: string, _slug: string, delta: number) => {
    watchRef.current[key] = (watchRef.current[key] ?? 0) + delta;
  }, []);

  const retryNext = useCallback(() => {
    const root = containerRef.current;
    if (root) root.scrollBy({ top: root.clientHeight, behavior: "smooth" });
  }, []);

  // keyboard for desktop bingers
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const root = containerRef.current;
      if (!root) return;
      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        root.scrollBy({ top: root.clientHeight, behavior: "smooth" });
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        root.scrollBy({ top: -root.clientHeight, behavior: "smooth" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-black">
      {/* floating top controls */}
      <div className="absolute inset-x-0 top-0 z-40 flex items-center justify-between p-4">
        <Link
          href="/shorts"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-black/50 text-white backdrop-blur transition-colors hover:bg-black/70"
          aria-label="Back to Short Dramas"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <span className="rounded-full border border-white/10 bg-black/45 px-4 py-1.5 font-display text-sm font-extrabold tracking-wide text-white backdrop-blur">
          FOR YOU
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMuted((m) => !m)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-black/50 text-white backdrop-blur transition-colors hover:bg-black/70"
            aria-label={muted ? "Unmute feed" : "Mute feed"}
          >
            {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
          <Link
            href="/shorts"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-black/50 text-white backdrop-blur transition-colors hover:bg-black/70"
            aria-label="Search the catalog"
          >
            <Search className="h-5 w-5" />
          </Link>
        </div>
      </div>

      {/* the rail */}
      <div
        id="vt-feed-scroll"
        ref={containerRef}
        className="h-[100dvh] w-full snap-y snap-mandatory overflow-y-scroll overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((it, i) => (
          <FeedPanel
            key={it.key}
            item={it}
            index={i}
            active={i === active}
            near={Math.abs(i - active) <= 1}
            muted={muted}
            mode={mode}
            onWatchDelta={onWatchDelta}
            onEpisodeEnd={handleEpisodeEnd}
            onRetryNext={retryNext}
          />
        ))}
      </div>

      {/* first-run swipe hint */}
      {items.length > 0 && (
        <div className="pointer-events-none absolute left-1/2 top-1/2 z-30 -translate-x-1/2 -translate-y-1/2 opacity-0 [animation:vt-hint-fade_5s_ease_1.2s_1_forwards]">
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-white/15 bg-black/55 px-6 py-4 backdrop-blur">
            <ChevronsUp className="h-7 w-7 animate-bounce text-fuchsia-300" />
            <p className="text-sm font-semibold text-white">Swipe up for the next episode</p>
            <p className="text-[11px] text-white/60">The more you watch, the smarter it gets</p>
          </div>
        </div>
      )}

      {/* boot screen */}
      {booting && items.length === 0 && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center gap-3 bg-black">
          <Loader2 className="h-8 w-8 animate-spin text-fuchsia-400" />
          <p className="text-sm text-white/75">Loading your feed…</p>
        </div>
      )}
    </div>
  );
}

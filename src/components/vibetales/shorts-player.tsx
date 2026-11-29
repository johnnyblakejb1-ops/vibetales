"use client";

// ============================================================
// Short Dramas — the episode player.
// TikTok-style 9:16 stage, episode rail, auto-advance, resume-
// where-you-left. Streams flow through VibeTales' own relay —
// nothing leaks the upstream source. hls.js loads on demand,
// and codecs the browser can't decode fall back gracefully:
// HEVC titles go native on Safari, or explain themselves.
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react";
import type Hls from "hls.js";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Loader2,
  MonitorPlay,
  Play,
  RefreshCw,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { stageMedia, stageWrap, useScreenMode } from "@/lib/fit";
import { hevcMseSupported, nativeHlsSupported } from "@/lib/h265";
import { ShortsCommentsSheet, ShortsSocialButtons, useDoubleTapLike, useShortSocial } from "./shorts-social";

type Episode = { n: number; src: string };
type DramaResp = {
  ok: boolean;
  drama: { slug: string; title: string; description: string; tags: string[]; total: number; cover: string };
  healthy: boolean;
  videoCodec?: "h264" | "hevc" | "unknown";
  episodes: Episode[];
};

const POS_KEY = (slug: string) => `vt_shorts_${slug}`;

export function ShortsPlayer({ slug }: { slug: string }) {
  const [data, setData] = useState<DramaResp | null>(null);
  const [phase, setPhase] = useState<"loading" | "ready" | "error" | "unsupported">("loading");
  const [attempt, setAttempt] = useState(0);
  const [n, setN] = useState(1);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const [started, setStarted] = useState(false);
  const [needsTap, setNeedsTap] = useState(false);
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const { mode, toggleMode } = useScreenMode();
  const social = useShortSocial(slug);

  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const startAtRef = useRef(0);
  const mutedRef = useRef(true);
  const attemptRef = useRef(0);
  const nRef = useRef(1);
  const lastSaveRef = useRef(0);
  const watchdogRef = useRef(0);
  const chipsRef = useRef<HTMLDivElement>(null);

  // keep the refs in sync outside of the render phase
  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);
  useEffect(() => {
    attemptRef.current = attempt;
  }, [attempt]);
  useEffect(() => {
    nRef.current = n;
  }, [n]);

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
      // no first frame in 12s — dead mirror or a codec the device can't
      // decode: one fresh mirror resolve, then the honest screen
      if (attemptRef.current === 0) setAttempt(1);
      else if (codecRef.current === "hevc") setPhase("unsupported");
      else setPhase("error");
    }, 12000);
  }, [disarmWatchdog]);

  // restore last position once
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(POS_KEY(slug)) ?? "null") as
        | { n?: number; t?: number }
        | null;
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved?.n && saved.n >= 1) setN(saved.n);
      if (saved?.t && saved.t > 3) startAtRef.current = saved.t;
    } catch {
      // private mode — start fresh
    }
  }, [slug]);

  // fetch the episode list (attempt > 0 forces a fresh mirror resolution)
  const resolving = attempt > 0;
  useEffect(() => {
    let cancelled = false;
    fetch(`/api/shorts/drama?slug=${encodeURIComponent(slug)}&r=${attempt > 0 ? 1 : 0}`, {
      cache: "no-store",
    })
      .then((r) => r.json())
      .then((d: DramaResp) => {
        if (cancelled) return;
        if (!d?.ok || !Array.isArray(d.episodes) || d.episodes.length === 0) {
          if (attempt === 0) setAttempt(1); // one automatic retry with fresh mirrors
          else setPhase("error");
          return;
        }
        setData(d);
        setPhase("ready");
        const eps = d.episodes.length;
        setN((cur) => Math.min(Math.max(1, cur), eps));
      })
      .catch(() => {
        if (!cancelled && attempt > 0) setPhase("error");
      });
    return () => {
      cancelled = true;
    };
  }, [attempt, slug]);

  const src = data?.episodes.find((e) => e.n === n)?.src;
  const total = data?.episodes.length ?? 0;

  // attach / detach the player whenever the source changes
  useEffect(() => {
    if (!src || !data) return;
    const video = videoRef.current;
    if (!video) return;
    let dead = false;
    let mediaRecovered = false;
    let hls: Hls | null = null;
    const startAt = startAtRef.current;
    startAtRef.current = 0;
    const codec = data.videoCodec ?? "unknown";

    const tryPlay = () => {
      if (dead) return;
      video.muted = mutedRef.current;
      const p = video.play();
      if (p && typeof p.catch === "function") p.catch(() => setNeedsTap(true));
    };
    const onFirstFrame = () => {
      disarmWatchdog();
      setStarted(true);
      setPaused(false);
      setNeedsTap(false);
    };

    // ---- HEVC the browser can't decode: try native HLS (Safari),
    //      otherwise be honest instead of showing a black screen.
    if (codec === "hevc" && !hevcMseSupported()) {
      if (nativeHlsSupported()) {
        video.src = src;
        if (startAt > 3) {
          video.addEventListener(
            "loadedmetadata",
            () => {
              try {
                video.currentTime = startAt;
              } catch {
                // ignore
              }
            },
            { once: true },
          );
        }
        video.addEventListener("loadeddata", () => {
          // only trust it when a real frame decoded — some browsers
          // fire loadeddata for streams they cannot actually show
          if (video.videoWidth > 0) {
            disarmWatchdog();
            tryPlay();
          }
        }, { once: true });
        video.addEventListener("playing", onFirstFrame, { once: true });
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
        hls = new HlsCtor({
          enableWorker: true,
          startPosition: startAt > 3 ? startAt : -1,
        });
        hlsRef.current = hls;
        hls.loadSource(src);
        hls.attachMedia(video);
        hls.on(HlsCtor.Events.MANIFEST_PARSED, tryPlay);
        hls.on(HlsCtor.Events.ERROR, (_e, d) => {
          if (!d?.fatal || dead) return;
          if (d.type === HlsCtor.ErrorTypes.MEDIA_ERROR && !mediaRecovered) {
            mediaRecovered = true;
            hls?.recoverMediaError();
            return;
          }
          // dead stream — re-resolve the mirror once, then give up gracefully
          if (attemptRef.current === 0) setAttempt(1);
          else if (codecRef.current === "hevc") setPhase("unsupported");
          else setPhase("error");
        });
        armWatchdog();
      } else if (video.canPlayType("application/vnd.apple.mpegurl") === "probably") {
        video.src = src;
        if (startAt > 3) {
          video.addEventListener(
            "loadedmetadata",
            () => {
              try {
                video.currentTime = startAt;
              } catch {
                // ignore
              }
            },
            { once: true },
          );
        }
        video.addEventListener("loadeddata", () => {
          if (video.videoWidth > 0) {
            disarmWatchdog();
            tryPlay();
          }
        }, { once: true });
        video.addEventListener("playing", onFirstFrame, { once: true });
        armWatchdog();
      } else {
        setPhase("error");
      }
    })();

    return () => {
      dead = true;
      hls?.destroy();
      if (hlsRef.current === hls) hlsRef.current = null;
      disarmWatchdog();
    };
  }, [src, attempt, data, armWatchdog, disarmWatchdog]);

  // keep the active episode chip visible
  useEffect(() => {
    const chip = chipsRef.current?.querySelector<HTMLElement>(`[data-ep="${n}"]`);
    chip?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [n, total]);

  function save(nVal: number, tVal: number) {
    try {
      localStorage.setItem(POS_KEY(slug), JSON.stringify({ n: nVal, t: Math.floor(tVal) }));
    } catch {
      // ignore
    }
  }

  function switchEp(next: number) {
    if (!data || next < 1 || next > data.episodes.length) return;
    setN(next);
    setProgress(0);
    setStarted(false);
    save(next, 0);
  }

  function onTimeUpdate(e: React.SyntheticEvent<HTMLVideoElement>) {
    const v = e.currentTarget;
    if (v.duration > 0) setProgress(Math.min(1, v.currentTime / v.duration));
    if (Date.now() - lastSaveRef.current > 3000) {
      lastSaveRef.current = Date.now();
      save(nRef.current, v.currentTime);
    }
  }

  function onEnded() {
    switchEp(nRef.current + 1); // auto-advance; no-op past the finale
  }

  function togglePlay() {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      const p = v.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
      setPaused(false);
    } else {
      v.pause();
      setPaused(true);
    }
  }

  function toggleMuted() {
    const v = videoRef.current;
    if (!v) return;
    const next = !muted;
    setMuted(next);
    mutedRef.current = next;
    v.muted = next;
    if (!next) {
      const p = v.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    }
  }

  function activate() {
    setNeedsTap(false);
    const v = videoRef.current;
    if (!v) return;
    v.muted = mutedRef.current;
    const p = v.play();
    if (p && typeof p.catch === "function") p.catch(() => setNeedsTap(true));
  }

  // TikTok tap language: single tap = play/pause, double tap = like
  const onVideoTap = useDoubleTapLike(social.like, togglePlay);

  const retry = useCallback(() => {
    setPhase("loading");
    setAttempt((a) => a + 1);
  }, []);

  // "Open it in Safari" escape hatch — copies this episode's link so the
  // viewer can paste it into a browser that can decode more formats.
  const copyLink = useCallback(() => {
    try {
      void navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard blocked — nothing graceful left to do here
    }
  }, []);

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-black">
      {/* the 9:16 stage — the whole picture always fits (no giant faces);
          "FULL" mode covers the screen edge to edge. Persisted choice. */}
      <div className={stageWrap(mode)}>
        <video
          ref={videoRef}
          className={cn("bg-black", stageMedia(mode))}
          playsInline
          muted={muted}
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
      </div>

      {/* ambient gradient + legibility scrims */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-fuchsia-950 via-black to-indigo-950" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/70 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

      {/* poster until the first frame lands */}
      {!started && data && (
        <div className={cn(stageWrap(mode), "pointer-events-none")}>
          <img
            src={data.drama.cover}
            alt=""
            className={cn("bg-black opacity-60", stageMedia(mode))}
          />
          <div className="absolute inset-0 bg-black/45" />
        </div>
      )}

      {/* top bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-center justify-between p-4">
        <Link
          href="/shorts"
          className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-black/50 text-white backdrop-blur transition-colors hover:bg-black/70"
          aria-label="Back to Short Dramas"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <span className="pointer-events-none max-w-[55%] truncate rounded-full border border-white/10 bg-black/50 px-3.5 py-1.5 text-sm font-semibold text-white backdrop-blur">
          {data ? data.drama.title : "Short Dramas"}
        </span>
        <span className="pointer-events-none flex h-10 items-center rounded-full border border-white/10 bg-black/50 px-3 text-xs font-semibold text-white/85 backdrop-blur">
          {total > 0 ? `Ep ${n}/${total}` : "…"}
        </span>
      </div>

      {/* title + tags */}
      {data && (
        <div className="pointer-events-none absolute inset-x-0 top-[4.5rem] z-20 px-5">
          <h1 className="text-xl font-bold leading-tight text-white sm:text-2xl">
            Episode {n}: {data.drama.title}
          </h1>
          {data.drama.tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {data.drama.tags.slice(0, 3).map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-white/85 backdrop-blur"
                >
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* tap-to-play */}
      {(needsTap || (paused && started)) && phase === "ready" && (
        <button
          onClick={needsTap ? activate : togglePlay}
          className="absolute inset-0 z-10 flex items-center justify-center"
          aria-label="Play"
        >
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white/15 backdrop-blur">
            <Play className="h-10 w-10 text-white" />
          </span>
        </button>
      )}
      {needsTap && !paused && (
        <p className="pointer-events-none absolute left-1/2 top-1/2 z-10 mt-16 -translate-x-1/2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-medium text-white backdrop-blur">
          Tap to start watching
        </p>
      )}

      {/* loading */}
      {phase === "loading" && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-black/60">
          <Loader2 className="h-8 w-8 animate-spin text-fuchsia-400" />
          <p className="text-sm text-white/75">{resolving ? "Switching streams…" : "Loading episode…"}</p>
        </div>
      )}

      {/* error — honest, and it always points at the Safari way out */}
      {phase === "error" && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-4 bg-black/80 px-6 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-fuchsia-500/30 bg-fuchsia-500/10">
            <MonitorPlay className="h-7 w-7 text-fuchsia-300" />
          </span>
          <p className="max-w-sm text-sm leading-relaxed text-white/85">
            This episode won&apos;t play here — this browser can&apos;t reach or decode
            its stream. Open VibeTales in <span className="font-bold">Safari</span> on
            iPhone, iPad or Mac to watch it — Safari plays formats other browsers
            can&apos;t.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={copyLink}
              className="flex items-center gap-2 rounded-full bg-fuchsia-600 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-fuchsia-500"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "Link copied — paste it in Safari" : "Copy link for Safari"}
            </button>
            <button
              onClick={retry}
              className="flex items-center gap-2 rounded-full border border-white/20 bg-black/50 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-black/70"
            >
              <RefreshCw className="h-4 w-4" /> Try again
            </button>
            <Link
              href="/shorts"
              className="rounded-full border border-white/20 bg-black/50 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-black/70"
            >
              Browse dramas
            </Link>
          </div>
        </div>
      )}

      {/* unsupported codec — honest, with a way out */}
      {phase === "unsupported" && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-4 bg-black/80 px-6 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-fuchsia-500/30 bg-fuchsia-500/10">
            <MonitorPlay className="h-7 w-7 text-fuchsia-300" />
          </span>
          <p className="max-w-sm text-sm leading-relaxed text-white/85">
            This drama streams in a high-efficiency format (HEVC) this browser
            can&apos;t decode. Open VibeTales in <span className="font-bold">Safari</span> on
            iPhone, iPad or Mac to watch it — or pick another drama for now.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={copyLink}
              className="flex items-center gap-2 rounded-full bg-fuchsia-600 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-fuchsia-500"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? "Link copied — paste it in Safari" : "Copy link for Safari"}
            </button>
            <Link
              href="/shorts"
              className="rounded-full border border-white/20 bg-black/50 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-black/70"
            >
              Browse dramas
            </Link>
            <button
              onClick={retry}
              className="flex items-center gap-2 rounded-full border border-white/20 bg-black/50 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-black/70"
            >
              <RefreshCw className="h-4 w-4" /> Try again
            </button>
          </div>
        </div>
      )}

      {/* bottom: progress, meta, episode rail */}
      {data && phase !== "loading" && (
        <div className="absolute inset-x-0 bottom-0 z-20 px-4 pb-24 md:pb-28">
          <div className="h-1 w-full overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-[width] duration-300"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between">
            <p className="text-xs font-semibold text-white/85">
              Episode {n} of {total}
              {n < total && <span className="ml-2 font-normal text-white/55">next one auto-plays</span>}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => switchEp(n - 1)}
                disabled={n <= 1}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white transition-colors hover:bg-black/60 disabled:opacity-40"
                aria-label="Previous episode"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => switchEp(n + 1)}
                disabled={n >= total}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white transition-colors hover:bg-black/60 disabled:opacity-40"
                aria-label="Next episode"
              >
                {n >= total ? <SkipForward className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div ref={chipsRef} className="mt-3 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {data.episodes.map((e) => (
              <button
                key={e.n}
                data-ep={e.n}
                onClick={() => switchEp(e.n)}
                className={cn(
                  "min-w-[54px] shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors",
                  e.n === n
                    ? "bg-fuchsia-600 text-white"
                    : "border border-white/15 bg-black/40 text-white/75 hover:bg-black/60",
                )}
              >
                Ep {e.n}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* right rail */}
      <div className="absolute bottom-36 right-3 z-20 flex flex-col items-center gap-3 md:bottom-40">
        <button
          onClick={toggleMuted}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white backdrop-blur transition-colors hover:bg-black/60"
          aria-label={muted ? "Turn sound on" : "Mute"}
        >
          {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </button>
        {/* likes + comments — TikTok style */}
        <ShortsSocialButtons slug={slug} />
        {/* the screen-size control: TikTok 9:16 stage vs edge-to-edge */}
        <button
          onClick={toggleMode}
          className="relative flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white backdrop-blur transition-colors hover:bg-black/60"
          aria-label={mode === "916" ? "Fill the whole screen (crop edges)" : "Back to the 9:16 TikTok stage"}
          title={mode === "916" ? "Screen size: 9:16 stage — tap for Full" : "Screen size: Full — tap for 9:16 stage"}
        >
          <span className="text-[10px] font-extrabold tracking-tight">{mode === "916" ? "9:16" : "FULL"}</span>
        </button>
        <button
          onClick={() => switchEp(n + 1)}
          disabled={!data || n >= total}
          className="flex flex-col items-center gap-1 text-white/85 outline-none disabled:opacity-40"
          aria-label="Skip to next episode"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/40 backdrop-blur transition-colors hover:bg-black/60">
            <SkipForward className="h-5 w-5" />
          </span>
          <span className="text-[10px] font-medium">Next ep</span>
        </button>
      </div>

      {/* comments sheet */}
      <ShortsCommentsSheet slug={slug} open={social.sheetOpen} onClose={social.closeSheet} />
    </div>
  );
}

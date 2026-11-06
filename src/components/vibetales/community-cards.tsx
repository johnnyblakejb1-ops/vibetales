"use client";

// ============================================================
// Community v2 — the free-story feed, rebuilt from zero.
// · WRITER SPOTLIGHT — the voices on the shelf, one rail.
// · IMMERSIVE CARDS  — title art on the cover, excerpt below,
//                      social layer at the base.
// · STORY THEATRE    — tap "Read" and the story takes over the
//                      whole screen: scroll progress, reading
//                      typography, reactions + comments docked.
// Same data, same APIs, same moderation — a different universe.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useVibe } from "@/lib/store";
import { FollowButton, ReactionButtons, CommentsPanel } from "./social";
import { genreByName, GENRES } from "@/lib/genres";
import { GenreIcon } from "./genre-icon";
import { MatureBadge, MatureGate } from "./mature-gate";
import { Button } from "@/components/ui/button";
import { ChevronUp, Users, PenLine, X, Clock, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

export type CommunityStory = {
  id: number;
  title: string;
  author: string;
  authorUsername: string | null;
  category: string | null;
  genre: string | null;
  body: string;
  createdAt: string;
};

/** Cover-band gradients per genre — generated cover art. */
const COVER: Record<string, string> = {
  Romance: "from-rose-600/80 via-pink-700/60 to-purple-950/80",
  Mystery: "from-violet-600/80 via-indigo-700/60 to-slate-950/80",
  Thriller: "from-red-600/80 via-orange-700/55 to-slate-950/80",
  Family: "from-amber-500/80 via-orange-600/55 to-stone-950/80",
  Campus: "from-sky-600/80 via-blue-700/60 to-indigo-950/80",
  Shorts: "from-emerald-500/80 via-teal-600/60 to-slate-950/80",
  Fantasy: "from-fuchsia-600/80 via-purple-700/60 to-slate-950/80",
  Mature: "from-red-700/80 via-rose-900/60 to-slate-990/90",
};

function coverFor(s: CommunityStory): string {
  return COVER[s.genre ?? ""] ?? "from-violet-600/70 via-fuchsia-700/50 to-slate-950/80";
}

function dateLabel(iso: string): string {
  const d = new Date(iso);
  return isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function readMinutes(body: string): number {
  return Math.max(1, Math.round(body.split(/\s+/).length / 200));
}

/* ============================================================
   ARENA STATS — the shelf's live pulse: stories · writers ·
   reading time on the shelf, in one holo strip.
   ============================================================ */
function ArenaStats({ stories }: { stories: CommunityStory[] }) {
  const stats = useMemo(() => {
    const writers = new Set(stories.map((s) => s.authorUsername || s.author)).size;
    const minutes = stories.reduce((acc, s) => acc + readMinutes(s.body), 0);
    return { stories: stories.length, writers, minutes };
  }, [stories]);

  return (
    <div className="holo-frame relative overflow-hidden rounded-2xl px-5 py-4">
      <div className="grid-overlay pointer-events-none absolute inset-0 opacity-50" />
      <div className="relative flex items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-cyan-300/80">
            The Writers' Arena · live shelf
          </p>
          <p className="mt-1.5 font-display text-lg font-bold sm:text-xl">
            <span className="grad-text">{stats.stories}</span>&nbsp;stories ·&nbsp;
            <span className="grad-text">{stats.writers}</span>&nbsp;voices ·&nbsp;
            <span className="grad-text">{stats.minutes}+</span>&nbsp;min of free reading
          </p>
        </div>
        <span className="live-dot live-halo hidden shrink-0 sm:inline-block" />
      </div>
    </div>
  );
}

/* ============================================================
   SPOTLIGHT — the newest story gets the big stage: a full-
   width broadcast card with giant title art and a live chip.
   ============================================================ */
function SpotlightCard({ story, onOpen }: { story: CommunityStory; onOpen: () => void }) {
  const g = story.genre ? genreByName(story.genre) : undefined;
  const mature = story.genre === "Mature" || story.category === "Mature";
  const excerpt = story.body.split(/\n{2,}/)[0] ?? story.body;
  const clipped = excerpt.length > 220 ? `${excerpt.slice(0, 220).trimEnd()}…` : excerpt;

  return (
    <article className="glass glass-top card-neon group relative overflow-hidden rounded-3xl">
      <button onClick={onOpen} className="relative block w-full text-left" aria-label={`Read ${story.title}`}>
        <div className={cn("sheen relative h-52 overflow-hidden bg-gradient-to-br sm:h-64", coverFor(story))}>
          <div className="scanlines absolute inset-0 opacity-30" />
          <div className="pointer-events-none absolute -right-6 -top-14 select-none font-display text-[15rem] font-extrabold leading-none text-white/[0.12] transition-transform duration-700 group-hover:scale-105">
            {(story.title || "?").trim().charAt(0).toUpperCase()}
          </div>
          <div className="pointer-events-none absolute -bottom-16 left-1/4 h-32 w-72 rounded-full bg-white/10 blur-3xl" />

          <div className="absolute left-4 top-4 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/40 bg-black/40 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-200 backdrop-blur">
              <span className="live-dot" style={{ width: 5, height: 5 }} /> Latest transmission
            </span>
            {story.genre ? (
              <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold backdrop-blur", g ? g.chip : "border-white/25 bg-black/30 text-white")}>
                {g ? <GenreIcon icon={g.icon} className="h-3 w-3" /> : null}
                {story.genre}
              </span>
            ) : null}
            {mature && <MatureBadge />}
          </div>

          <div className="absolute inset-x-4 bottom-4 sm:inset-x-6">
            <p className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-white/75">
              <Clock className="h-3 w-3" /> {readMinutes(story.body)} min · Free read
            </p>
            <h2 className="font-display text-2xl font-extrabold leading-tight text-white drop-shadow-[0_2px_18px_oklch(0.1_0.02_290/0.8)] sm:text-4xl">
              {story.title}
            </h2>
          </div>
        </div>
      </button>

      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground">
          <span className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 font-display text-xs font-bold text-white shadow-[0_0_14px_-2px_oklch(0.67_0.26_315/0.7)]">
              {(story.authorUsername || story.author).slice(0, 1).toUpperCase()}
            </span>
            <span>
              <span className="font-semibold text-foreground/90">{story.author}</span>
              {story.authorUsername ? <span className="text-violet-300"> @{story.authorUsername}</span> : null}
              {dateLabel(story.createdAt) ? <span className="text-muted-foreground/70"> · {dateLabel(story.createdAt)}</span> : ""}
            </span>
          </span>
          {story.authorUsername && <FollowButton username={story.authorUsername} compact />}
        </div>
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-foreground/80">{clipped}</p>
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
          <ReactionButtons target={`story:${story.id}`} size="sm" />
          <Button
            onClick={onOpen}
            size="sm"
            className="btn-neon h-9 rounded-full px-5 font-display text-xs font-bold tracking-wide"
          >
            Open the spotlight
          </Button>
        </div>
      </div>
    </article>
  );
}

/* ============================================================
   WRITER SPOTLIGHT
   ============================================================ */
function WriterSpotlight({ stories }: { stories: CommunityStory[] }) {
  const writers = useMemo(() => {
    const map = new Map<string, { name: string; username: string | null; count: number; genre: string | null }>();
    for (const s of stories) {
      const key = s.authorUsername || s.author;
      const cur = map.get(key);
      if (cur) cur.count += 1;
      else map.set(key, { name: s.author, username: s.authorUsername, count: 1, genre: s.genre });
    }
    return [...map.values()].sort((a, b) => b.count - a.count).slice(0, 10);
  }, [stories]);

  if (writers.length < 2) return null;

  return (
    <div className="rail -mx-4 px-4 pb-1">
      {writers.map((w) => (
        <div key={w.username || w.name} className="glass flex w-auto shrink-0 items-center gap-3 rounded-2xl px-4 py-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 font-display text-xs font-bold text-white shadow-[0_0_14px_-2px_oklch(0.67_0.26_315/0.7)]">
            {w.name.slice(0, 1).toUpperCase()}
          </span>
          <span className="min-w-0">
            <span className="block max-w-36 truncate text-xs font-bold">{w.name}</span>
            <span className="block text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              {w.count} stor{w.count === 1 ? "y" : "ies"}
              {w.genre ? ` · ${w.genre}` : ""}
            </span>
          </span>
          {w.username && <FollowButton username={w.username} compact />}
        </div>
      ))}
    </div>
  );
}

/* ============================================================
   THE STORY THEATRE — full-screen reading overlay
   ============================================================ */
function StoryTheatre({
  story,
  onClose,
}: {
  story: CommunityStory;
  onClose: () => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);

  const g = story.genre ? genreByName(story.genre) : undefined;
  const matureOk = useVibe((st) => st.matureOk);
  const mature = story.genre === "Mature" || story.category === "Mature";
  const blurred = mature && !matureOk;

  // lock page scroll + escape key while the theatre is open
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    setProgress(max > 0 ? Math.min(1, el.scrollTop / max) : 1);
  };

  const paragraphs = story.body.split(/\n{2,}/).filter(Boolean);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="fixed inset-0 z-[80] bg-[oklch(0.1_0.026_290/96%)] backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-label={story.title}
    >
      {/* reading progress — a thin broadcast line at the very top */}
      <div className="absolute inset-x-0 top-0 z-20 h-[3px] bg-white/[0.06]">
        <div
          className="h-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400 shadow-[0_0_12px_oklch(0.67_0.26_315/0.9)] transition-[width] duration-150"
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </div>

      {/* top bar */}
      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-3 bg-gradient-to-b from-[oklch(0.1_0.026_290/92%)] to-transparent px-4 pb-8 pt-4">
        <button
          onClick={onClose}
          className="flex h-9 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3.5 text-xs font-semibold text-foreground/85 backdrop-blur transition-colors hover:bg-white/[0.1]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> All stories
        </button>
        <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-300 backdrop-blur">
          {Math.round(progress * 100)}% read
        </span>
      </div>

      {/* the stage */}
      <div
        ref={scrollRef}
        onScroll={onScroll}
        className="h-full overflow-y-auto overscroll-contain"
      >
        {/* cinematic header band */}
        <header className={cn("relative flex h-52 flex-col justify-end overflow-hidden bg-gradient-to-br p-6 sm:h-64", coverFor(story))}>
          <div className="scanlines absolute inset-0 opacity-30" />
          <div className="pointer-events-none absolute -right-4 top-2 select-none font-display text-[11rem] font-extrabold leading-none text-white/[0.1]">
            {(story.title || "?").trim().charAt(0).toUpperCase()}
          </div>
          <div className="relative mx-auto w-full max-w-2xl">
            <div className="flex flex-wrap items-center gap-1.5">
              {story.genre ? (
                <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold backdrop-blur", g ? g.chip : "border-white/25 bg-black/30 text-white")}>
                  {g ? <GenreIcon icon={g.icon} className="h-3 w-3" /> : null}
                  {story.genre}
                </span>
              ) : null}
              <span className="rounded-full border border-white/25 bg-black/30 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white/85 backdrop-blur">
                Free read · {readMinutes(story.body)} min
              </span>
              {mature && <MatureBadge />}
            </div>
            <h1 className="mt-3 font-display text-2xl font-extrabold leading-tight text-white drop-shadow-[0_2px_18px_oklch(0.1_0.02_290/0.8)] sm:text-4xl">
              {story.title}
            </h1>
          </div>
        </header>

        <div className="mx-auto max-w-2xl px-5 pb-40 pt-6">
          {/* author row */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 font-display text-sm font-bold text-white shadow-[0_0_16px_-2px_oklch(0.67_0.26_315/0.8)]">
              {(story.authorUsername || story.author).slice(0, 1).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-foreground/90">{story.author}</span>
              <span className="block text-xs text-muted-foreground">
                {story.authorUsername ? `@${story.authorUsername} · ` : ""}
                {dateLabel(story.createdAt)}
              </span>
            </span>
            {story.authorUsername && <FollowButton username={story.authorUsername} />}
          </div>

          {/* the text itself */}
          <div className="relative mt-8">
            <div
              className={cn(
                "space-y-5 font-serif text-[16.5px] leading-[1.85] text-foreground/92",
                blurred && "pointer-events-none blur-[7px] select-none",
              )}
            >
              {paragraphs.map((p, i) => (
                <p key={i} className={cn("whitespace-pre-wrap", i === 0 && "dropcap")}>
                  {p}
                </p>
              ))}
            </div>
            {blurred && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Button onClick={() => setGateOpen(true)} className="btn-neon rounded-full font-bold">
                  <MatureBadge className="border-white/40 bg-transparent text-white" />
                  Confirm you are 18+ to read
                </Button>
              </div>
            )}
          </div>

          <p className="mt-10 text-center font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground/60">
            — end of transmission —
          </p>
        </div>
      </div>

      {/* docked social bar */}
      <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[oklch(0.1_0.026_290/98%)] via-[oklch(0.1_0.026_290/85%)] to-transparent px-4 pb-5 pt-8">
        <div className="glass-strong mx-auto flex max-w-2xl flex-col rounded-2xl p-3">
          <div className="flex items-center justify-between gap-2">
            <ReactionButtons
              target={`story:${story.id}`}
              size="sm"
              onToggleComments={() => setCommentsOpen((o) => !o)}
            />
            <Button variant="ghost" size="sm" onClick={onClose} className="h-8 gap-1.5 text-xs text-muted-foreground">
              <X className="h-3.5 w-3.5" /> Close
            </Button>
          </div>
          {commentsOpen && (
            <div className="mt-3 max-h-[38dvh] overflow-y-auto border-t border-white/[0.07] pt-3">
              <CommentsPanel target={`story:${story.id}`} />
            </div>
          )}
        </div>
      </div>

      {gateOpen && <MatureGate onDecline={() => setGateOpen(false)} />}
    </motion.div>
  );
}

/* ============================================================
   IMMERSIVE STORY CARD
   ============================================================ */
function StoryCard({
  story,
  onOpen,
}: {
  story: CommunityStory;
  onOpen: () => void;
}) {
  const s = story;
  const g = s.genre ? genreByName(s.genre) : undefined;
  const mature = s.genre === "Mature" || s.category === "Mature";
  const dateStr = dateLabel(s.createdAt);
  const excerpt = s.body.split(/\n{2,}/)[0] ?? s.body;
  const clipped = excerpt.length > 190 ? `${excerpt.slice(0, 190).trimEnd()}…` : excerpt;

  return (
    <article className="glass glass-top card-neon group relative overflow-hidden rounded-3xl">
      {/* cover band with title art */}
      <button onClick={onOpen} className="relative block w-full text-left" aria-label={`Read ${s.title}`}>
        <div className={cn("sheen relative h-40 overflow-hidden bg-gradient-to-br sm:h-44", coverFor(s))}>
          <div className="scanlines absolute inset-0 opacity-30" />
          <div className="pointer-events-none absolute -right-3 -top-8 select-none font-display text-[9.5rem] font-extrabold leading-none text-white/[0.12] transition-transform duration-500 group-hover:scale-105">
            {(s.title || "?").trim().charAt(0).toUpperCase()}
          </div>
          <div className="pointer-events-none absolute -bottom-12 left-1/3 h-24 w-48 rounded-full bg-white/10 blur-2xl" />

          <div className="absolute left-4 top-4 flex flex-wrap items-center gap-1.5">
            {s.genre ? (
              <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold backdrop-blur", g ? g.chip : "border-white/25 bg-black/30 text-white")}>
                {g ? <GenreIcon icon={g.icon} className="h-3 w-3" /> : null}
                {s.genre}
              </span>
            ) : null}
            {mature && <MatureBadge />}
          </div>

          <div className="absolute inset-x-4 bottom-4">
            <p className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-white/75">
              <Clock className="h-3 w-3" /> {readMinutes(s.body)} min · Free read
            </p>
            <h2 className="font-display text-xl font-extrabold leading-snug text-white drop-shadow-[0_2px_14px_oklch(0.1_0.02_290/0.75)] sm:text-2xl">
              {s.title}
            </h2>
          </div>
        </div>
      </button>

      <div className="p-5">
        {/* author + follow */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground">
          <span className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 text-[10px] font-bold text-white shadow-[0_0_12px_-2px_oklch(0.67_0.26_315/0.7)]">
              {(s.authorUsername || s.author).slice(0, 1).toUpperCase()}
            </span>
            <span>
              <span className="font-semibold text-foreground/85">{s.author}</span>
              {s.authorUsername ? <span className="text-violet-300"> @{s.authorUsername}</span> : null}
              {dateStr ? <span className="text-muted-foreground/70"> · {dateStr}</span> : ""}
            </span>
          </span>
          {s.authorUsername ? <FollowButton username={s.authorUsername} compact /> : null}
        </div>

        {/* excerpt */}
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-foreground/80">{clipped}</p>

        {/* actions */}
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-3.5">
          <ReactionButtons target={`story:${s.id}`} size="sm" />
          <Button
            onClick={onOpen}
            size="sm"
            className="btn-neon h-9 rounded-full px-5 font-display text-xs font-bold tracking-wide"
          >
            <ChevronUp className="mr-1 h-3.5 w-3.5 rotate-180" />
            Read in theatre
          </Button>
        </div>
      </div>
    </article>
  );
}

/* ============================================================
   THE FEED
   ============================================================ */
export function CommunityCards({ stories }: { stories: CommunityStory[] }) {
  const profile = useVibe((s) => s.profile);
  const [followingFilter, setFollowingFilter] = useState(false);
  const [following, setFollowing] = useState<string[]>([]);
  const [genreFilter, setGenreFilter] = useState<string | null>(null);
  const [sort, setSort] = useState<"new" | "old">("new");
  const [openId, setOpenId] = useState<number | null>(null);

  // who do I follow? (only fetched when asked for)
  useEffect(() => {
    if (!followingFilter || !profile) return;
    let alive = true;
    (async () => {
      try {
        const res = await fetch("/api/follow", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: profile.username, token: profile.token }),
        });
        const data = await res.json().catch(() => ({}));
        if (alive && data.ok) setFollowing(data.following || []);
      } catch {
        // offline
      }
    })();
    return () => {
      alive = false;
    };
  }, [followingFilter, profile?.username, profile?.token]);

  // genres actually on the shelf — chips only show when used
  const shelfGenres = useMemo(() => {
    const names = new Set<string>();
    for (const s of stories) if (s.genre) names.add(s.genre);
    return GENRES.filter((g) => names.has(g.name));
  }, [stories]);

  const visible = useMemo(() => {
    let out = [...stories];
    if (genreFilter) out = out.filter((s) => s.genre === genreFilter);
    if (followingFilter && profile) {
      out = out.filter((s) => s.authorUsername && following.includes(s.authorUsername));
    }
    out.sort((a, b) => {
      const ta = new Date(a.createdAt).getTime() || 0;
      const tb = new Date(b.createdAt).getTime() || 0;
      return sort === "new" ? tb - ta : ta - tb;
    });
    return out;
  }, [stories, genreFilter, followingFilter, following, profile?.username, sort]);

  const openStory = stories.find((s) => s.id === openId) ?? null;

  if (stories.length === 0) {
    return (
      <div className="holo-frame relative overflow-hidden rounded-3xl p-10 text-center">
        <div className="grid-overlay pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 via-fuchsia-600 to-cyan-500 shadow-[0_0_30px_-6px_oklch(0.67_0.26_315/0.9)]">
            <PenLine className="h-6 w-6 text-white" />
          </span>
          <p className="mt-4 font-display text-xl font-bold">The shelf is almost empty</p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
            Be the first to see your name here. Send us your drama, thriller or short story — if it
            grips readers, we publish it.
          </p>
          <Link
            href="/write"
            className="btn-neon mt-5 inline-flex h-10 items-center rounded-full px-6 font-display text-sm font-bold tracking-wide"
          >
            <PenLine className="mr-1.5 h-4 w-4" /> Send your story
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <ArenaStats stories={stories} />

      <WriterSpotlight stories={stories} />

      {/* control bar */}
      <div className="sticky top-[104px] z-30 -mx-4 px-4 py-2">
        <div className="glass-strong flex items-center gap-2 overflow-x-auto rounded-2xl p-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {profile && (
            <>
              <FilterPill active={!followingFilter} onClick={() => setFollowingFilter(false)}>
                All stories
              </FilterPill>
              <FilterPill active={followingFilter} onClick={() => setFollowingFilter(true)}>
                <Users className="h-3.5 w-3.5" /> Following
              </FilterPill>
              <span className="mx-1 h-5 w-px shrink-0 bg-white/10" />
            </>
          )}
          <FilterPill active={!genreFilter} onClick={() => setGenreFilter(null)} accent="cyan">
            All genres
          </FilterPill>
          {shelfGenres.map((g) => (
            <FilterPill
              key={g.name}
              active={genreFilter === g.name}
              onClick={() => setGenreFilter(genreFilter === g.name ? null : g.name)}
              activeCls={g.chipActive}
            >
              <GenreIcon icon={g.icon} className="h-3.5 w-3.5" />
              {g.name}
              {g.mature ? " · 18+" : ""}
            </FilterPill>
          ))}
          <span className="mx-1 h-5 w-px shrink-0 bg-white/10" />
          <FilterPill active={sort === "new"} onClick={() => setSort("new")} accent="cyan">
            Newest
          </FilterPill>
          <FilterPill active={sort === "old"} onClick={() => setSort("old")} accent="cyan">
            Oldest
          </FilterPill>
        </div>
      </div>

      {visible.length === 0 && (
        <div className="glass rounded-2xl p-6 text-center text-sm text-muted-foreground">
          {genreFilter
            ? "Nothing in this genre yet on the community shelf."
            : "Nothing here yet — follow a writer with the Follow button and their stories will gather on this shelf."}
        </div>
      )}

      {/* the newest story takes the big stage — only when no filter narrows the shelf */}
      {!genreFilter && !followingFilter && sort === "new" && visible[0] && (
        <SpotlightCard story={visible[0]} onOpen={() => setOpenId(visible[0].id)} />
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        {visible.slice(visible.length > 1 && !genreFilter && !followingFilter && sort === "new" ? 1 : 0).map((s) => (
          <StoryCard key={s.id} story={s} onOpen={() => setOpenId(s.id)} />
        ))}
      </div>

      {openStory && (
        <StoryTheatre story={openStory} onClose={() => setOpenId(null)} />
      )}
    </div>
  );
}

function FilterPill({
  active,
  onClick,
  children,
  activeCls,
  accent = "violet",
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  activeCls?: string;
  accent?: "violet" | "cyan";
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all",
        active
          ? activeCls ??
              (accent === "cyan"
                ? "border-cyan-400 bg-cyan-400 text-[oklch(0.2_0.05_230)] shadow-[0_0_16px_-4px_oklch(0.79_0.13_215/0.8)]"
                : "border-violet-400 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-[0_0_16px_-4px_oklch(0.67_0.26_315/0.8)]")
          : "border-white/10 bg-white/[0.04] text-muted-foreground hover:border-white/20 hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

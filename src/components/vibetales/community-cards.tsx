"use client";

// ============================================================
// Community v3 — the free-story feed, rebuilt for binge reading.
// · SERIAL DETECTION — stories titled "… — Episode 4: …" are
//   chained into ONE series (by writer + base title), always
//   listed in STORY ORDER: Episode 1 first, Episode 7 last.
// · WRITER SPOTLIGHT — the voices on the shelf, one rail.
// · SERIES CARDS — a serial shows as one cover with its
//   episode count, not seven loose cards.
// · CHAPTER THEATRE — full-screen reading with PREV / NEXT
//   chapter controls, and the premium hook: the moment the
//   reader scrolls to 100%, the next chapter is pulled in
//   automatically and flows straight on.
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
import {
  ChevronUp,
  Users,
  PenLine,
  X,
  Clock,
  ArrowLeft,
  ChevronRight,
  ChevronLeft,
  BookOpenText,
  Layers,
  Share2,
} from "lucide-react";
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

function coverForGenre(genre: string | null | undefined): string {
  return COVER[genre ?? ""] ?? "from-violet-600/70 via-fuchsia-700/50 to-slate-950/80";
}

function coverFor(s: CommunityStory): string {
  return coverForGenre(s.genre);
}

function dateLabel(iso: string): string {
  const d = new Date(iso);
  return isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function readMinutes(body: string): number {
  return Math.max(1, Math.round(body.split(/\s+/).length / 200));
}

/* ============================================================
   EPISODE PARSING — "The Artist of Abbi River — Episode 6:
   The Fisher" becomes { base, ep: 6, epTitle: "The Fisher" }.
   Understands Episode / Ep / Part / Chapter / Chap, with any
   of — - : , ; separators (or just a space).
   ============================================================ */
const EP_RE =
  /^(.*?)(?:[\s]*[—–\-:;,]+\s*|\s+)(?:episode|part|chapter|chap|ep)\b[\s.#]*([0-9]{1,3})\s*(?:[—–\-:,.]\s*(.*))?$/i;

export function parseEpisode(title: string): { base: string; ep: number | null; epTitle: string } {
  const t = (title ?? "").trim();
  const m = t.match(EP_RE);
  if (!m) return { base: t, ep: null, epTitle: "" };
  const base = m[1].trim().replace(/[\s]*[—–\-:,.]+$/, "").trim();
  return { base: base || t, ep: Number(m[2]), epTitle: (m[3] ?? "").trim() };
}

type Episode = { story: CommunityStory; ep: number; epTitle: string };

type Serial = {
  key: string;
  base: string;
  author: string;
  authorUsername: string | null;
  genre: string | null;
  category: string | null;
  createdAt: string; // earliest episode date
  latestAt: string; // newest episode date
  minutes: number; // total reading time
  episodes: Episode[]; // ALWAYS story order — Episode 1 first
  mature: boolean;
};

function serialKeyOf(s: CommunityStory, base: string): string {
  return `${(s.authorUsername || s.author).toLowerCase()}::~${base.toLowerCase()}`;
}

function timeOf(iso: string): number {
  return new Date(iso).getTime() || 0;
}

/** Group the shelf: serials (multi-episode stories) + standalone stories. */
function buildSerials(stories: CommunityStory[]): { serials: Serial[]; singles: CommunityStory[] } {
  const map = new Map<string, Serial>();
  const singles: CommunityStory[] = [];
  for (const s of stories) {
    const { base, ep, epTitle } = parseEpisode(s.title);
    if (ep == null) {
      singles.push(s);
      continue;
    }
    const key = serialKeyOf(s, base);
    let ser = map.get(key);
    if (!ser) {
      ser = {
        key,
        base,
        author: s.author,
        authorUsername: s.authorUsername,
        genre: s.genre,
        category: s.category,
        createdAt: s.createdAt,
        latestAt: s.createdAt,
        minutes: 0,
        episodes: [],
        mature: false,
      };
      map.set(key, ser);
    }
    ser.episodes.push({ story: s, ep, epTitle });
    ser.minutes += readMinutes(s.body);
    if (!ser.genre && s.genre) ser.genre = s.genre;
    if (s.genre === "Mature" || s.category === "Mature") ser.mature = true;
    const t = timeOf(s.createdAt);
    if (t < timeOf(ser.createdAt)) ser.createdAt = s.createdAt;
    if (t > timeOf(ser.latestAt)) ser.latestAt = s.createdAt;
  }
  // story order inside every serial: Episode 1 first, always
  for (const ser of map.values()) ser.episodes.sort((a, b) => a.ep - b.ep);
  return { serials: [...map.values()], singles };
}

/* ============================================================
   ARENA STATS — the shelf's live pulse.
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
            The Writers&apos; Arena · live shelf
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
   SPOTLIGHT — single story (unchanged behaviour)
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
   SERIES SPOTLIGHT — a serial takes the big stage: one cover,
   the series title, and a "Start Episode 1" invitation.
   ============================================================ */
function SeriesSpotlight({ serial, onOpen }: { serial: Serial; onOpen: () => void }) {
  const g = serial.genre ? genreByName(serial.genre) : undefined;
  const first = serial.episodes[0];
  const last = serial.episodes[serial.episodes.length - 1];
  const initial = (serial.base || "?").trim().charAt(0).toUpperCase();
  const latestDate = dateLabel(serial.latestAt);
  const firstLabel = first.epTitle || first.story.title;

  return (
    <article className="glass glass-top card-neon group relative overflow-hidden rounded-3xl">
      <button onClick={onOpen} className="relative block w-full text-left" aria-label={`Read ${serial.base}`}>
        <div className={cn("sheen relative h-52 overflow-hidden bg-gradient-to-br sm:h-64", coverForGenre(serial.genre))}>
          <div className="scanlines absolute inset-0 opacity-30" />
          <div className="pointer-events-none absolute -right-6 -top-14 select-none font-display text-[15rem] font-extrabold leading-none text-white/[0.12] transition-transform duration-700 group-hover:scale-105">
            {initial}
          </div>
          <div className="pointer-events-none absolute -bottom-16 left-1/4 h-32 w-72 rounded-full bg-white/10 blur-3xl" />

          <div className="absolute left-4 top-4 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/40 bg-black/40 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-200 backdrop-blur">
              <Layers className="h-3 w-3" /> Series · {serial.episodes.length} episodes
            </span>
            {serial.genre ? (
              <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold backdrop-blur", g ? g.chip : "border-white/25 bg-black/30 text-white")}>
                {g ? <GenreIcon icon={g.icon} className="h-3 w-3" /> : null}
                {serial.genre}
              </span>
            ) : null}
            {serial.mature && <MatureBadge />}
          </div>

          <div className="absolute inset-x-4 bottom-4 sm:inset-x-6">
            <p className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-white/75">
              <Clock className="h-3 w-3" /> {serial.minutes} min · {serial.episodes.length} episodes · Free read
            </p>
            <h2 className="font-display text-2xl font-extrabold leading-tight text-white drop-shadow-[0_2px_18px_oklch(0.1_0.02_290/0.8)] sm:text-4xl">
              {serial.base}
            </h2>
          </div>
        </div>
      </button>

      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground">
          <span className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 font-display text-xs font-bold text-white shadow-[0_0_14px_-2px_oklch(0.67_0.26_315/0.7)]">
              {(serial.authorUsername || serial.author).slice(0, 1).toUpperCase()}
            </span>
            <span>
              <span className="font-semibold text-foreground/90">{serial.author}</span>
              {serial.authorUsername ? <span className="text-violet-300"> @{serial.authorUsername}</span> : null}
              {latestDate ? <span className="text-muted-foreground/70"> · New episode {latestDate}</span> : ""}
            </span>
          </span>
          {serial.authorUsername && <FollowButton username={serial.authorUsername} compact />}
        </div>
        <p className="mt-3 text-sm leading-relaxed text-foreground/80">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-cyan-300">Start with</span>{" "}
          <span className="font-semibold text-foreground">Episode {first.ep}</span>
          {firstLabel ? <> — {firstLabel.length > 90 ? `${firstLabel.slice(0, 90).trimEnd()}…` : firstLabel}</> : null}
          {serial.episodes.length > 1 && (
            <span className="text-muted-foreground"> · {serial.episodes.length - 1} more episode{serial.episodes.length - 1 === 1 ? "" : "s"} after that</span>
          )}
        </p>
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-4">
          <ReactionButtons target={`story:${first.story.id}`} size="sm" />
          <Button
            onClick={onOpen}
            size="sm"
            className="btn-neon h-9 rounded-full px-5 font-display text-xs font-bold tracking-wide"
          >
            <BookOpenText className="mr-1 h-3.5 w-3.5" /> Start Episode {first.ep}
          </Button>
        </div>
      </div>
    </article>
  );
}

/* ============================================================
   STORY CARD — single, standalone story
   ============================================================ */
function StoryCard({ story, onOpen }: { story: CommunityStory; onOpen: () => void }) {
  const s = story;
  const g = s.genre ? genreByName(s.genre) : undefined;
  const mature = s.genre === "Mature" || s.category === "Mature";
  const dateStr = dateLabel(s.createdAt);
  const excerpt = s.body.split(/\n{2,}/)[0] ?? s.body;
  const clipped = excerpt.length > 190 ? `${excerpt.slice(0, 190).trimEnd()}…` : excerpt;

  return (
    <article className="glass glass-top card-neon group relative overflow-hidden rounded-3xl">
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

        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-foreground/80">{clipped}</p>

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
   SERIES CARD — one serial, one cover, episodes in story order
   ============================================================ */
function SeriesCard({ serial, onOpen }: { serial: Serial; onOpen: () => void }) {
  const g = serial.genre ? genreByName(serial.genre) : undefined;
  const first = serial.episodes[0];
  const last = serial.episodes[serial.episodes.length - 1];
  const initial = (serial.base || "?").trim().charAt(0).toUpperCase();
  const firstLabel = first.epTitle || first.story.title;
  const latestDate = dateLabel(serial.latestAt);

  return (
    <article className="glass glass-top card-neon group relative overflow-hidden rounded-3xl">
      <button onClick={onOpen} className="relative block w-full text-left" aria-label={`Read ${serial.base}`}>
        <div className={cn("sheen relative h-40 overflow-hidden bg-gradient-to-br sm:h-44", coverForGenre(serial.genre))}>
          <div className="scanlines absolute inset-0 opacity-30" />
          <div className="pointer-events-none absolute -right-3 -top-8 select-none font-display text-[9.5rem] font-extrabold leading-none text-white/[0.12] transition-transform duration-500 group-hover:scale-105">
            {initial}
          </div>
          <div className="pointer-events-none absolute -bottom-12 left-1/3 h-24 w-48 rounded-full bg-white/10 blur-2xl" />

          <div className="absolute left-4 top-4 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full border border-cyan-300/40 bg-black/40 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-200 backdrop-blur">
              <Layers className="h-3 w-3" /> Series
            </span>
            {serial.genre ? (
              <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold backdrop-blur", g ? g.chip : "border-white/25 bg-black/30 text-white")}>
                {g ? <GenreIcon icon={g.icon} className="h-3 w-3" /> : null}
                {serial.genre}
              </span>
            ) : null}
            {serial.mature && <MatureBadge />}
          </div>

          <div className="absolute inset-x-4 bottom-4">
            <p className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-white/75">
              <Clock className="h-3 w-3" /> {serial.minutes} min · {serial.episodes.length} episodes · Free
            </p>
            <h2 className="font-display text-xl font-extrabold leading-snug text-white drop-shadow-[0_2px_14px_oklch(0.1_0.02_290/0.75)] sm:text-2xl">
              {serial.base}
            </h2>
          </div>
        </div>
      </button>

      <div className="p-5">
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground">
          <span className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 text-[10px] font-bold text-white shadow-[0_0_12px_-2px_oklch(0.67_0.26_315/0.7)]">
              {(serial.authorUsername || serial.author).slice(0, 1).toUpperCase()}
            </span>
            <span>
              <span className="font-semibold text-foreground/85">{serial.author}</span>
              {serial.authorUsername ? <span className="text-violet-300"> @{serial.authorUsername}</span> : null}
            </span>
          </span>
          {serial.authorUsername ? <FollowButton username={serial.authorUsername} compact /> : null}
        </div>

        {/* episode ladder — story order, Episode 1 first */}
        <div className="mt-3 space-y-1.5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
          <p className="flex items-start gap-2 text-sm leading-snug">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-violet-600 to-cyan-500 font-mono text-[10px] font-bold text-white">
              {first.ep}
            </span>
            <span className="min-w-0">
              <span className="font-semibold text-foreground/90">{firstLabel}</span>
              <span className="block text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Episode {first.ep} · start here</span>
            </span>
          </p>
          {serial.episodes.length > 1 && (
            <p className="flex items-center gap-2 border-t border-white/[0.05] pt-1.5 text-xs text-muted-foreground">
              <span className="flex h-5 items-center rounded-md bg-white/[0.06] px-1.5 font-mono text-[10px] font-bold text-muted-foreground">
                {serial.episodes.length - 1}+
              </span>
              <span className="min-w-0 truncate">
                up to Episode {last.ep}
                {last.epTitle ? ` — ${last.epTitle}` : ""}
                {latestDate ? ` · ${latestDate}` : ""}
              </span>
            </p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-3.5">
          <ReactionButtons target={`story:${first.story.id}`} size="sm" />
          <Button
            onClick={onOpen}
            size="sm"
            className="btn-neon h-9 rounded-full px-5 font-display text-xs font-bold tracking-wide"
          >
            <BookOpenText className="mr-1 h-3.5 w-3.5" /> Read from Episode {first.ep}
          </Button>
        </div>
      </div>
    </article>
  );
}

/* ============================================================
   THE CHAPTER THEATRE — full-screen reading with the binge
   engine: prev/next chapter controls, and the moment the
   reader scrolls to 100%, the next chapter is pulled in and
   flows on automatically.
   ============================================================ */
function ChapterTheatre({
  stories,
  startId,
  onClose,
}: {
  stories: CommunityStory[];
  startId: number;
  onClose: () => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const chapterRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pulledRef = useRef(0);
  const scrollToIdxRef = useRef<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);

  const matureOk = useVibe((st) => st.matureOk);

  // The chain of chapters for the opened story — for a serial this
  // is EVERY episode in story order (Episode 1 … Episode N); for a
  // standalone story it is the story alone.
  const chain = useMemo<Episode[]>(() => {
    const start = stories.find((s) => s.id === startId);
    if (!start) return [];
    const { base, ep } = parseEpisode(start.title);
    if (ep == null) return [{ story: start, ep: -1, epTitle: "" }];
    const { serials } = buildSerials(stories);
    const ser = serials.find((x) => x.key === serialKeyOf(start, base));
    return ser ? ser.episodes : [{ story: start, ep: -1, epTitle: "" }];
  }, [stories, startId]);

  const startIdx = Math.max(
    0,
    chain.findIndex((c) => c.story.id === startId),
  );
  const total = chain.length;
  const isSerial = total > 1 && chain[0].ep >= 1;
  const serialBase = isSerial ? parseEpisode(chain[0].story.title).base : chain[0]?.story.title ?? "";
  const lastEp = chain[chain.length - 1]?.ep ?? 0;

  // chapters currently on the stage — everything from the opening
  // chapter up to loadedUpto (inclusive), in story order
  const [loadedUpto, setLoadedUpto] = useState(startIdx);
  const loaded = chain.slice(startIdx, loadedUpto + 1);
  const lastLoaded = loaded[loaded.length - 1];
  const nextChapter = loadedUpto < total - 1 ? chain[loadedUpto + 1] : null;
  const currentChapter = loaded[Math.min(currentIdx, loaded.length - 1)];
  const currentAbs = startIdx + Math.min(currentIdx, loaded.length - 1);

  // lock page scroll + escape key while the theatre is open
  useEffect(() => {
    pulledRef.current = startIdx;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onClose]);

  // after a chapter is pulled, glide to it if asked
  useEffect(() => {
    if (scrollToIdxRef.current == null) return;
    const idx = scrollToIdxRef.current;
    scrollToIdxRef.current = null;
    const raf = requestAnimationFrame(() => {
      chapterRefs.current[idx]?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    return () => cancelAnimationFrame(raf);
  }, [loadedUpto]);

  function goTo(absIdx: number) {
    const el = chapterRefs.current[absIdx - startIdx];
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /** Load chapters up to absIdx (and scroll to it when `scroll`). */
  function ensureLoaded(absIdx: number, scroll: boolean) {
    if (absIdx > loadedUpto) {
      if (pulledRef.current < absIdx) pulledRef.current = absIdx;
      setLoadedUpto(absIdx);
      if (scroll) scrollToIdxRef.current = absIdx - startIdx;
    } else if (scroll) {
      goTo(absIdx);
    }
  }

  function onScroll() {
    const el = scrollRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    setProgress(max > 0 ? Math.min(1, el.scrollTop / max) : 1);

    // which chapter is the reader in?
    const base = el.getBoundingClientRect();
    let cur = 0;
    chapterRefs.current.forEach((c, i) => {
      if (!c) return;
      if (c.getBoundingClientRect().top - base.top < el.clientHeight * 0.4) cur = i;
    });
    setCurrentIdx(cur);

    // THE HOOK — scrolled to 100%: pull the next chapter immediately
    const atBottom = el.scrollTop > 40 && el.scrollTop + el.clientHeight >= el.scrollHeight - 8;
    if (atBottom && max > 0 && loadedUpto < total - 1 && pulledRef.current <= loadedUpto) {
      pulledRef.current = loadedUpto + 1;
      setLoadedUpto(loadedUpto + 1);
    }
  }

  async function share() {
    const text = isSerial ? `${serialBase} — all ${total} episodes on VibeTales` : `${chain[0].story.title} on VibeTales`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "VibeTales", text, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(`${text}\n${window.location.href}`);
      }
    } catch {
      // user cancelled
    }
  }

  if (!lastLoaded) return null;

  const dialogLabel = isSerial ? `${serialBase} — episode ${currentChapter.ep} of ${lastEp}` : chain[0].story.title;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="fixed inset-0 z-[80] bg-[oklch(0.1_0.026_290/96%)] backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-label={dialogLabel}
    >
      {/* reading progress — a thin broadcast line at the very top */}
      <div className="absolute inset-x-0 top-0 z-20 h-[3px] bg-white/[0.06]">
        <div
          className="h-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400 shadow-[0_0_12px_oklch(0.67_0.26_315/0.9)] transition-[width] duration-150"
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </div>

      {/* top bar — back · chapter controls · progress */}
      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-2 bg-gradient-to-b from-[oklch(0.1_0.026_290/92%)] to-transparent px-3 pb-8 pt-4 sm:px-4">
        <button
          onClick={onClose}
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3 text-xs font-semibold text-foreground/85 backdrop-blur transition-colors hover:bg-white/[0.1]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> <span className="hidden sm:inline">All stories</span>
        </button>

        {isSerial && (
          <div className="flex min-w-0 items-center gap-0.5 rounded-full border border-white/10 bg-white/[0.05] p-0.5 backdrop-blur">
            <button
              onClick={() => currentAbs > startIdx && goTo(currentAbs - 1)}
              disabled={currentAbs <= startIdx}
              aria-label="Previous chapter"
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full transition-colors",
                currentAbs > startIdx ? "text-foreground hover:bg-white/[0.1]" : "text-muted-foreground/40",
              )}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[74px] text-center font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-300">
              EP {currentChapter.ep} / {lastEp}
            </span>
            <button
              onClick={() => currentAbs < total - 1 && ensureLoaded(currentAbs + 1, true)}
              disabled={currentAbs >= total - 1}
              aria-label="Next chapter"
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full transition-colors",
                currentAbs < total - 1 ? "text-foreground hover:bg-white/[0.1]" : "text-muted-foreground/40",
              )}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        <span className="hidden h-9 shrink-0 items-center rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-300 backdrop-blur sm:inline-flex">
          {Math.round(progress * 100)}% read
        </span>
      </div>

      {/* the stage — every loaded chapter flows down the same scroll */}
      <div ref={scrollRef} onScroll={onScroll} className="h-full overflow-y-auto overscroll-contain">
        {loaded.map((ch, i) => {
          const s = ch.story;
          const first = i === 0;
          const mature = s.genre === "Mature" || s.category === "Mature";
          const blurred = mature && !matureOk;
          const g = s.genre ? genreByName(s.genre) : undefined;
          const paragraphs = s.body.split(/\n{2,}/).filter(Boolean);

          return (
            <div
              key={s.id}
              ref={(el) => {
                chapterRefs.current[i] = el;
              }}
              className="scroll-mt-20"
            >
              {first ? (
                /* ---- the opening chapter: cinematic header band ---- */
                <>
                  <header className={cn("relative flex h-52 flex-col justify-end overflow-hidden bg-gradient-to-br p-6 sm:h-64", coverFor(s))}>
                    <div className="scanlines absolute inset-0 opacity-30" />
                    <div className="pointer-events-none absolute -right-4 top-2 select-none font-display text-[11rem] font-extrabold leading-none text-white/[0.1]">
                      {(serialBase || s.title || "?").trim().charAt(0).toUpperCase()}
                    </div>
                    <div className="relative mx-auto w-full max-w-2xl">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {isSerial && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-cyan-300/40 bg-black/40 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-200 backdrop-blur">
                            <Layers className="h-3 w-3" /> Series · {total} episodes
                          </span>
                        )}
                        {s.genre ? (
                          <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold backdrop-blur", g ? g.chip : "border-white/25 bg-black/30 text-white")}>
                            {g ? <GenreIcon icon={g.icon} className="h-3 w-3" /> : null}
                            {s.genre}
                          </span>
                        ) : null}
                        <span className="rounded-full border border-white/25 bg-black/30 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white/85 backdrop-blur">
                          Free read · {readMinutes(s.body)} min
                        </span>
                        {mature && <MatureBadge />}
                      </div>
                      <h1 className="mt-3 font-display text-2xl font-extrabold leading-tight text-white drop-shadow-[0_2px_18px_oklch(0.1_0.02_290/0.8)] sm:text-4xl">
                        {isSerial ? serialBase : s.title}
                      </h1>
                      {isSerial && (
                        <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.25em] text-white/80">
                          Episode {ch.ep}{ch.epTitle ? ` — ${ch.epTitle}` : ""}
                        </p>
                      )}
                    </div>
                  </header>

                  <div className="mx-auto max-w-2xl px-5 pt-6">
                    {/* author row */}
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-cyan-500 font-display text-sm font-bold text-white shadow-[0_0_16px_-2px_oklch(0.67_0.26_315/0.8)]">
                        {(s.authorUsername || s.author).slice(0, 1).toUpperCase()}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold text-foreground/90">{s.author}</span>
                        <span className="block text-xs text-muted-foreground">
                          {s.authorUsername ? `@${s.authorUsername} · ` : ""}
                          {dateLabel(s.createdAt)}
                        </span>
                      </span>
                      {s.authorUsername && <FollowButton username={s.authorUsername} />}
                    </div>
                  </div>
                </>
              ) : (
                /* ---- a pulled chapter: broadcast transition divider ---- */
                <div className="mx-auto mt-16 max-w-2xl animate-in fade-in slide-in-from-bottom-6 duration-500 px-5">
                  <div className="flex items-center gap-3">
                    <span className="h-px flex-1 bg-gradient-to-r from-transparent to-cyan-400/50" />
                    <span className="flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/[0.07] px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-cyan-300 backdrop-blur">
                      <span className="live-dot" style={{ width: 5, height: 5 }} /> Episode {ch.ep}
                    </span>
                    <span className="h-px flex-1 bg-gradient-to-l from-transparent to-cyan-400/50" />
                  </div>
                  {ch.epTitle && (
                    <h2 className="mt-5 text-center font-display text-2xl font-extrabold leading-tight sm:text-3xl">
                      {ch.epTitle}
                    </h2>
                  )}
                  <p className="mt-2.5 text-center text-xs text-muted-foreground">
                    {dateLabel(s.createdAt)} · {readMinutes(s.body)} min · pulled automatically
                  </p>
                  <div className="mt-5 flex justify-center">
                    <ReactionButtons target={`story:${s.id}`} size="sm" />
                  </div>
                </div>
              )}

              {/* the text itself */}
              <div className="relative mx-auto mt-8 max-w-2xl px-5">
                <div
                  className={cn(
                    "space-y-5 font-serif text-[16.5px] leading-[1.85] text-foreground/92",
                    blurred && "pointer-events-none blur-[7px] select-none",
                  )}
                >
                  {paragraphs.map((p, j) => (
                    <p key={j} className={cn("whitespace-pre-wrap", first && j === 0 && "dropcap")}>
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
            </div>
          );
        })}

        {/* ---- up next: the teaser that hooks ---- */}
        {nextChapter && (
          <div className="mx-auto mt-12 max-w-2xl animate-in fade-in slide-in-from-bottom-4 duration-500 px-5">
            <div className="glass relative overflow-hidden rounded-2xl border border-cyan-400/20 p-5 text-center sm:p-6">
              <div className="scanlines pointer-events-none absolute inset-0 opacity-20" />
              <p className="relative flex items-center justify-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-cyan-300">
                <span className="live-dot live-halo relative" /> Up next · pulls in automatically
              </p>
              <p className="relative mt-3 font-display text-lg font-extrabold leading-snug sm:text-xl">
                Episode {nextChapter.ep}
                {nextChapter.epTitle ? ` — ${nextChapter.epTitle}` : ""}
              </p>
              <p className="relative mt-2 text-xs leading-relaxed text-muted-foreground">
                Keep scrolling — the moment you reach the bottom, Episode {nextChapter.ep} loads by itself.
              </p>
              <Button
                size="sm"
                onClick={() => ensureLoaded(loadedUpto + 1, true)}
                className="btn-neon relative mt-4 rounded-full px-6 font-display text-xs font-bold tracking-wide"
              >
                Read Episode {nextChapter.ep} now <ChevronRight className="ml-1 h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        )}

        {/* ---- the finale ---- */}
        {!nextChapter && (
          <div className="mx-auto mt-12 max-w-2xl px-5">
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.04] to-transparent p-6 text-center">
              <div className="scanlines pointer-events-none absolute inset-0 opacity-20" />
              <p className="relative font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
                — end of transmission —
              </p>
              {isSerial && (
                <p className="relative mt-3 font-display text-xl font-extrabold sm:text-2xl">
                  You finished all {total} episodes
                </p>
              )}
              <p className="relative mt-1.5 text-sm text-muted-foreground">
                {isSerial ? serialBase : chain[0].story.title} · {chain[0].story.author}
              </p>
              <div className="relative mt-5 flex flex-wrap items-center justify-center gap-2">
                <Button variant="outline" size="sm" onClick={share} className="rounded-full">
                  <Share2 className="mr-1.5 h-3.5 w-3.5" /> Share
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClose}
                  className="rounded-full text-muted-foreground"
                >
                  More stories
                </Button>
              </div>
            </div>
          </div>
        )}

        <div className="h-44" />
      </div>

      {/* docked social bar — always tracks the chapter you just finished */}
      <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[oklch(0.1_0.026_290/98%)] via-[oklch(0.1_0.026_290/85%)] to-transparent px-4 pb-5 pt-8">
        <div className="glass-strong mx-auto flex max-w-2xl flex-col rounded-2xl p-3">
          <div className="flex items-center justify-between gap-2">
            <ReactionButtons
              target={`story:${lastLoaded.story.id}`}
              size="sm"
              onToggleComments={() => setCommentsOpen((o) => !o)}
            />
            <div className="flex items-center gap-2">
              {isSerial && currentAbs < total - 1 && (
                <Button
                  size="sm"
                  onClick={() => ensureLoaded(currentAbs + 1, true)}
                  className="btn-neon h-8 rounded-full px-4 font-display text-xs font-bold"
                >
                  Next <ChevronRight className="ml-0.5 h-3.5 w-3.5" />
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={onClose} className="h-8 gap-1.5 text-xs text-muted-foreground">
                <X className="h-3.5 w-3.5" /> Close
              </Button>
            </div>
          </div>
          {commentsOpen && (
            <div className="mt-3 max-h-[38dvh] overflow-y-auto border-t border-white/[0.07] pt-3">
              <CommentsPanel target={`story:${lastLoaded.story.id}`} />
            </div>
          )}
        </div>
      </div>

      {gateOpen && !matureOk && <MatureGate onDecline={() => setGateOpen(false)} />}
    </motion.div>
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
  // "old" is the default: the shelf opens in story order —
  // Episode 1 first, exactly how a binge reader wants it.
  const [sort, setSort] = useState<"new" | "old">("old");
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

  // serials + singles, built from the WHOLE shelf (chains stay
  // complete even when a genre filter narrows the feed)
  const groups = useMemo(() => buildSerials(stories), [stories]);

  // the visible feed: serial cards + standalone cards, sorted
  const feed = useMemo(() => {
    const keepSerial = (ser: Serial) => {
      if (genreFilter && !ser.episodes.some((e) => e.story.genre === genreFilter) && ser.genre !== genreFilter) {
        return false;
      }
      if (followingFilter && profile && !(ser.authorUsername && following.includes(ser.authorUsername))) {
        return false;
      }
      return true;
    };
    const keepSingle = (s: CommunityStory) => {
      if (genreFilter && s.genre !== genreFilter) return false;
      if (followingFilter && profile && !(s.authorUsername && following.includes(s.authorUsername))) return false;
      return true;
    };

    type Item =
      | { kind: "serial"; serial: Serial; date: number }
      | { kind: "single"; story: CommunityStory; date: number };

    const items: Item[] = [
      ...groups.serials.filter(keepSerial).map((serial) => ({
        kind: "serial" as const,
        serial,
        date: sort === "new" ? timeOf(serial.latestAt) : timeOf(serial.createdAt),
      })),
      ...groups.singles.filter(keepSingle).map((story) => ({
        kind: "single" as const,
        story,
        date: timeOf(story.createdAt),
      })),
    ];
    items.sort((a, b) => (sort === "new" ? b.date - a.date : a.date - b.date));
    return items;
  }, [groups, genreFilter, followingFilter, following, profile?.username, sort]);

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

  const spot = !genreFilter && !followingFilter ? feed[0] : undefined;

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

      {feed.length === 0 && (
        <div className="glass rounded-2xl p-6 text-center text-sm text-muted-foreground">
          {genreFilter
            ? "Nothing in this genre yet on the community shelf."
            : "Nothing here yet — follow a writer with the Follow button and their stories will gather on this shelf."}
        </div>
      )}

      {/* the head of the shelf takes the big stage */}
      {spot && spot.kind === "serial" && (
        <SeriesSpotlight
          serial={spot.serial}
          onOpen={() => setOpenId(spot.serial.episodes[0].story.id)}
        />
      )}
      {spot && spot.kind === "single" && (
        <SpotlightCard story={spot.story} onOpen={() => setOpenId(spot.story.id)} />
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        {feed.slice(spot ? 1 : 0).map((item) =>
          item.kind === "serial" ? (
            <SeriesCard key={`ser-${item.serial.key}`} serial={item.serial} onOpen={() => setOpenId(item.serial.episodes[0].story.id)} />
          ) : (
            <StoryCard key={`s-${item.story.id}`} story={item.story} onOpen={() => setOpenId(item.story.id)} />
          ),
        )}
      </div>

      {openId != null && (
        <ChapterTheatre key={`th-${openId}`} stories={stories} startId={openId} onClose={() => setOpenId(null)} />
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

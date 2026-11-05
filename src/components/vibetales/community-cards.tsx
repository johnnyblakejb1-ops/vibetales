"use client";

// ============================================================
// Community story cards — the social layer of the Community page.
// Like / dislike, comments with replies, #hashtags, @mentions and
// a Follow button next to writers who have an account. Stories
// carry their genre as a neon chip plus a generated cover strip,
// and Mature (18+) stories stay blurred until age is confirmed.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { useVibe } from "@/lib/store";
import { FollowButton, ReactionButtons, CommentsPanel } from "./social";
import { genreByName, GENRES } from "@/lib/genres";
import { GenreIcon } from "./genre-icon";
import { MatureBadge, MatureGate } from "./mature-gate";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp, Users, PenLine } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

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

const BODY_CLAMP = 1500;

/** Cover-strip gradients per genre — the card's generated artwork. */
const COVER: Record<string, string> = {
  Romance: "from-rose-600/70 via-pink-700/60 to-purple-900/70",
  Mystery: "from-violet-600/70 via-indigo-700/60 to-slate-900/70",
  Thriller: "from-red-600/70 via-orange-700/55 to-slate-900/70",
  Family: "from-amber-500/70 via-orange-600/55 to-stone-900/70",
  Campus: "from-sky-600/70 via-blue-700/60 to-indigo-900/70",
  Shorts: "from-emerald-500/70 via-teal-600/60 to-slate-900/70",
  Fantasy: "from-fuchsia-600/70 via-purple-700/60 to-slate-900/70",
  Mature: "from-red-700/70 via-rose-900/60 to-slate-950/80",
};

export function CommunityCards({ stories }: { stories: CommunityStory[] }) {
  const profile = useVibe((s) => s.profile);
  const [followingFilter, setFollowingFilter] = useState(false);
  const [following, setFollowing] = useState<string[]>([]);
  const [genreFilter, setGenreFilter] = useState<string | null>(null);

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

  // genres actually present on the shelf — chips only show when used
  const shelfGenres = useMemo(() => {
    const names = new Set<string>();
    for (const s of stories) if (s.genre) names.add(s.genre);
    return GENRES.filter((g) => names.has(g.name));
  }, [stories]);

  const visible = useMemo(() => {
    let out = stories;
    if (genreFilter) out = out.filter((s) => s.genre === genreFilter);
    if (followingFilter && profile) {
      out = out.filter((s) => s.authorUsername && following.includes(s.authorUsername));
    }
    return out;
  }, [stories, genreFilter, followingFilter, following, profile?.username]);

  if (stories.length === 0) {
    return (
      <div className="neon-frame relative overflow-hidden rounded-3xl p-10 text-center">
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
            className="btn-neon mt-5 inline-flex h-10 items-center rounded-full px-6 text-sm font-bold tracking-wide"
          >
            <PenLine className="mr-1.5 h-4 w-4" /> Send your story
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* ============ STICKY FILTER BAR ============ */}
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
        </div>
      </div>

      {visible.length === 0 && (
        <div className="glass rounded-2xl p-6 text-center text-sm text-muted-foreground">
          {genreFilter
            ? "Nothing in this genre yet on the community shelf."
            : "Nothing here yet — follow a writer with the Follow button and their stories will gather on this shelf."}
        </div>
      )}

      {visible.map((s) => (
        <StoryCard key={s.id} story={s} />
      ))}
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

function StoryCard({ story: s }: { story: CommunityStory }) {
  const matureOk = useVibe((st) => st.matureOk);
  const [expanded, setExpanded] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [gateOpen, setGateOpen] = useState(false);

  const date = new Date(s.createdAt);
  const dateStr = isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  const g = s.genre ? genreByName(s.genre) : undefined;
  const mature = s.genre === "Mature" || s.category === "Mature";
  const blurred = mature && !matureOk;

  const long = s.body.length > BODY_CLAMP;
  const shown = expanded || !long ? s.body : `${s.body.slice(0, BODY_CLAMP).trimEnd()}…`;

  const cover = COVER[s.genre ?? ""] ?? "from-violet-600/60 via-fuchsia-700/50 to-slate-900/70";
  const initial = (s.title || "?").trim().charAt(0).toUpperCase();

  return (
    <article className="glass group relative overflow-hidden rounded-2xl">
      {gateOpen && <MatureGate onDecline={() => setGateOpen(false)} />}

      {/* generated cover strip */}
      <div className={`sheen relative flex h-24 items-end justify-between overflow-hidden bg-gradient-to-br p-4 sm:h-28 ${cover}`}>
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, oklch(1 0 0 / 6%) 0 1px, transparent 1px 4px)",
          }}
        />
        <div className="pointer-events-none absolute -right-2 -top-6 select-none font-display text-[7rem] font-bold leading-none text-white/[0.13]">
          {initial}
        </div>
        <div className="relative flex flex-wrap items-center gap-1.5">
          {s.genre ? (
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-bold backdrop-blur",
                g ? g.chip : "border-white/25 bg-black/30 text-white",
              )}
            >
              {g ? <GenreIcon icon={g.icon} className="h-3 w-3" /> : null}
              {s.genre}
            </span>
          ) : null}
          {s.category ? (
            <span className="rounded-full border border-violet-400/40 bg-black/30 px-2.5 py-0.5 text-[11px] font-semibold text-violet-200 backdrop-blur">
              {s.category}
            </span>
          ) : null}
          {mature && <MatureBadge />}
        </div>
        <span className="relative rounded-full border border-white/25 bg-black/30 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white/85 backdrop-blur">
          Free read
        </span>
      </div>

      <div className="p-5">
        <h2 className="font-display text-xl font-bold leading-snug">{s.title}</h2>

        <div className="mt-2 flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground">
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

        <div className="relative mt-3.5">
          <p
            className={cn(
              "whitespace-pre-wrap text-sm leading-relaxed text-foreground/90",
              blurred && "pointer-events-none blur-[6px] select-none",
            )}
          >
            {shown}
          </p>
          {blurred && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Button
                onClick={() => setGateOpen(true)}
                className="btn-neon rounded-full font-bold"
              >
                <MatureBadge className="border-white/40 bg-transparent text-white" />
                Confirm you are 18+ to read
              </Button>
            </div>
          )}
        </div>

        {long && !blurred && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setExpanded((e) => !e)}
            className="mt-1.5 h-8 px-2 text-cyan-300 hover:text-cyan-200"
          >
            {expanded ? (
              <>
                Show less <ChevronUp className="ml-1 h-3.5 w-3.5" />
              </>
            ) : (
              <>
                Read the full story <ChevronDown className="ml-1 h-3.5 w-3.5" />
              </>
            )}
          </Button>
        )}

        <div className="mt-4 border-t border-white/[0.07] pt-3">
          <ReactionButtons target={`story:${s.id}`} onToggleComments={() => setCommentsOpen((o) => !o)} />
        </div>
        {commentsOpen && <div className="mt-2"><CommentsPanel target={`story:${s.id}`} /></div>}
      </div>
    </article>
  );
}

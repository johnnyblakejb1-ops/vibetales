"use client";

// ============================================================
// Community story cards — the social layer of the Community page.
// Like / dislike, comments with replies, #hashtags, @mentions and
// a Follow button next to writers who have an account. Stories
// carry their genre as a colourful chip, and Mature (18+) stories
// stay blurred until the reader confirms their age.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { useVibe } from "@/lib/store";
import { FollowButton, ReactionButtons, CommentsPanel } from "./social";
import { genreByName, GENRES } from "@/lib/genres";
import { GenreIcon } from "./genre-icon";
import { MatureBadge, MatureGate } from "./mature-gate";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp, Users } from "lucide-react";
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

const BODY_CLAMP = 1500;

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
      <div className="rounded-xl border border-border/60 bg-card p-8 text-center">
        <p className="font-semibold">The shelf is almost empty</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Be the first to see your name here. Send us your drama, thriller or short story — if it
          grips readers, we publish it.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* All / Following switch */}
      {profile && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setFollowingFilter(false)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
              !followingFilter
                ? "border-amber-500/50 bg-amber-500/15 text-amber-500"
                : "border-border/60 text-muted-foreground hover:bg-accent",
            )}
          >
            All stories
          </button>
          <button
            onClick={() => setFollowingFilter(true)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
              followingFilter
                ? "border-amber-500/50 bg-amber-500/15 text-amber-500"
                : "border-border/60 text-muted-foreground hover:bg-accent",
            )}
          >
            <Users className="h-3.5 w-3.5" /> From writers I follow
          </button>
        </div>
      )}

      {/* genre chips — appear when the shelf has tagged stories */}
      {shelfGenres.length > 0 && (
        <div className="-mx-4 overflow-x-auto px-4 pb-1">
          <div className="flex w-max items-center gap-2">
            <button
              onClick={() => setGenreFilter(null)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                !genreFilter
                  ? "border-amber-500 bg-amber-500 text-black"
                  : "border-border/60 bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              All genres
            </button>
            {shelfGenres.map((g) => {
              const active = genreFilter === g.name;
              return (
                <button
                  key={g.name}
                  onClick={() => setGenreFilter(active ? null : g.name)}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                    active ? g.chipActive : `${g.chip} hover:brightness-125`,
                  )}
                >
                  <GenreIcon icon={g.icon} className="h-3.5 w-3.5" />
                  {g.name}
                  {g.mature ? " · 18+" : ""}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {visible.length === 0 && (
        <div className="rounded-xl border border-border/60 bg-card p-6 text-center text-sm text-muted-foreground">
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

  return (
    <article className="relative rounded-xl border border-border/60 bg-card p-5">
      {gateOpen && <MatureGate onDecline={() => setGateOpen(false)} />}
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-bold">{s.title}</h2>
        <div className="flex flex-wrap items-center gap-1.5">
          {s.genre ? (
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                g ? g.chip : "border-border/60 bg-card text-muted-foreground",
              )}
            >
              {g ? <GenreIcon icon={g.icon} className="h-3 w-3" /> : null}
              {s.genre}
            </span>
          ) : null}
          {s.category ? (
            <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-500">
              {s.category}
            </span>
          ) : null}
          {mature && <MatureBadge />}
        </div>
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span>
          by <span className="font-medium text-foreground/80">{s.author}</span>
          {s.authorUsername ? <span className="text-amber-500/90"> @{s.authorUsername}</span> : null}
          {dateStr ? ` · ${dateStr}` : ""}
        </span>
        {s.authorUsername ? <FollowButton username={s.authorUsername} compact /> : null}
      </div>

      <div className="relative mt-3">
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
              className="bg-red-600 font-semibold text-white hover:bg-red-500"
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
          className="mt-1.5 h-8 px-2 text-amber-500 hover:text-amber-400"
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

      <div className="mt-4">
        <ReactionButtons target={`story:${s.id}`} onToggleComments={() => setCommentsOpen((o) => !o)} />
      </div>
      {commentsOpen && <div className="mt-2"><CommentsPanel target={`story:${s.id}`} /></div>}
    </article>
  );
}

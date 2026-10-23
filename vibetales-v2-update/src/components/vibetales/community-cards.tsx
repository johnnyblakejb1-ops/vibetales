"use client";

// ============================================================
// Community story cards — the social layer of the Community page.
// Like / dislike, comments with replies, #hashtags, @mentions and
// a Follow button next to writers who have an account.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { useVibe } from "@/lib/store";
import { FollowButton, ReactionButtons, CommentsPanel } from "./social";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp, Users } from "lucide-react";
import { cn } from "@/lib/utils";

export type CommunityStory = {
  id: number;
  title: string;
  author: string;
  authorUsername: string | null;
  category: string | null;
  body: string;
  createdAt: string;
};

const BODY_CLAMP = 1500;

export function CommunityCards({ stories }: { stories: CommunityStory[] }) {
  const profile = useVibe((s) => s.profile);
  const [followingFilter, setFollowingFilter] = useState(false);
  const [following, setFollowing] = useState<string[]>([]);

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

  const visible = useMemo(() => {
    if (!followingFilter || !profile) return stories;
    return stories.filter((s) => s.authorUsername && following.includes(s.authorUsername));
  }, [stories, followingFilter, following, profile?.username]);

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
        <div className="flex items-center gap-2">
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

      {visible.length === 0 && (
        <div className="rounded-xl border border-border/60 bg-card p-6 text-center text-sm text-muted-foreground">
          Nothing here yet — follow a writer with the Follow button and their stories will gather
          on this shelf.
        </div>
      )}

      {visible.map((s) => (
        <StoryCard key={s.id} story={s} />
      ))}
    </div>
  );
}

function StoryCard({ story: s }: { story: CommunityStory }) {
  const [expanded, setExpanded] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);

  const date = new Date(s.createdAt);
  const dateStr = isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

  const long = s.body.length > BODY_CLAMP;
  const shown = expanded || !long ? s.body : `${s.body.slice(0, BODY_CLAMP).trimEnd()}…`;

  return (
    <article className="rounded-xl border border-border/60 bg-card p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-bold">{s.title}</h2>
        {s.category ? (
          <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-500">
            {s.category}
          </span>
        ) : null}
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span>
          by <span className="font-medium text-foreground/80">{s.author}</span>
          {s.authorUsername ? <span className="text-amber-500/90"> @{s.authorUsername}</span> : null}
          {dateStr ? ` · ${dateStr}` : ""}
        </span>
        {s.authorUsername ? <FollowButton username={s.authorUsername} compact /> : null}
      </div>

      <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">{shown}</p>

      {long && (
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

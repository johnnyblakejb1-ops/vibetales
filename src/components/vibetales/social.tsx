"use client";

// ============================================================
// The "living app" kit: reactions, comment threads (with replies,
// #hashtags and @mentions) and a follow-writer button.
// Everything talks to /api/react, /api/comments and /api/follow.
// Readers without an account get a one-tap path to join.
// ============================================================
import { useCallback, useEffect, useMemo, useState } from "react";
import { useVibe } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, MessageSquare, ThumbsDown, ThumbsUp, UserRoundPlus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

// ---- shared helpers ------------------------------------------------------

function timeAgo(iso: string): string {
  const t = new Date(iso).getTime();
  if (isNaN(t)) return "";
  const s = Math.max(1, Math.floor((Date.now() - t) / 1000));
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  return new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

type RichProps = { text: string; onTag?: (tag: string) => void };

/** Highlights #hashtags and @mentions and makes them tappable. */
export function RichText({ text, onTag }: RichProps) {
  const parts = useMemo(() => text.split(/([#@][a-zA-Z0-9_]+)/g), [text]);
  return (
    <>
      {parts.map((p, i) => {
        if (p.length > 1 && (p[0] === "#" || p[0] === "@")) {
          return (
            <button
              key={i}
              onClick={onTag ? () => onTag(p) : undefined}
              className={cn(
                "font-medium",
                p[0] === "#" ? "text-violet-300 hover:underline" : "text-rose-400 hover:underline",
                !onTag && "cursor-default hover:no-underline",
              )}
            >
              {p}
            </button>
          );
        }
        return <span key={i}>{p}</span>;
      })}
    </>
  );
}

// ---- reactions ------------------------------------------------------------

export type ReactionCounts = { likes: number; dislikes: number; mine: 0 | 1 | -1 };

export function useReactions(target: string, enabled = true) {
  const profile = useVibe((s) => s.profile);
  const setAuthOpen = useVibe((s) => s.setAuthOpen);
  const [state, setState] = useState<ReactionCounts>({ likes: 0, dislikes: 0, mine: 0 });
  const [loaded, setLoaded] = useState(false);

  const query = useCallback(async () => {
    if (!enabled) return; // lazy — panels far off-screen fetch nothing
    try {
      const params = new URLSearchParams({ target });
      if (profile) {
        params.set("username", profile.username);
        params.set("token", profile.token);
      }
      const res = await fetch(`/api/react?${params.toString()}`);
      const data = await res.json().catch(() => ({}));
      if (data.ok) setState({ likes: data.likes, dislikes: data.dislikes, mine: data.mine });
    } catch {
      // offline — keep zeros
    } finally {
      setLoaded(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, profile?.username, profile?.token, enabled]);

  useEffect(() => {
    query();
  }, [query]);

  async function send(value: 1 | -1) {
    if (!profile) {
      setAuthOpen(true);
      return;
    }
    try {
      const res = await fetch("/api/react", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target, value, username: profile.username, token: profile.token }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.ok) setState({ likes: data.likes, dislikes: data.dislikes, mine: data.mine });
      else if (data.needAuth) setAuthOpen(true);
    } catch {
      // offline
    }
  }

  return { state, loaded, send, refresh: query };
}

export function ReactionButtons({
  target,
  onToggleComments,
  commentCount,
  size = "md",
}: {
  target: string;
  onToggleComments?: () => void;
  commentCount?: number;
  size?: "md" | "sm";
}) {
  const { state, send } = useReactions(target);
  const btn = size === "sm" ? "h-8 px-2.5 text-xs" : "h-9 px-3 text-sm";
  const icon = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        onClick={() => send(1)}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border font-medium transition-colors",
          btn,
          state.mine === 1
            ? "border-violet-500/50 bg-violet-500/15 text-violet-300"
            : "border-border/60 text-muted-foreground hover:bg-accent hover:text-foreground",
        )}
        aria-label="Like"
      >
        <ThumbsUp className={cn(icon, state.mine === 1 && "fill-current")} />
        {state.likes > 0 ? state.likes : "Like"}
      </button>
      <button
        onClick={() => send(-1)}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border font-medium transition-colors",
          btn,
          state.mine === -1
            ? "border-rose-500/50 bg-rose-500/10 text-rose-400"
            : "border-border/60 text-muted-foreground hover:bg-accent hover:text-foreground",
        )}
        aria-label="Dislike"
      >
        <ThumbsDown className={cn(icon, state.mine === -1 && "fill-current")} />
        {state.dislikes > 0 ? state.dislikes : "Meh"}
      </button>
      {onToggleComments && (
        <button
          onClick={onToggleComments}
          className="inline-flex items-center gap-1.5 rounded-full border border-border/60 px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <MessageSquare className="h-4 w-4" />
          {commentCount && commentCount > 0 ? commentCount : "Comments"}
        </button>
      )}
    </div>
  );
}

// ---- comments -------------------------------------------------------------

type CommentRow = {
  id: number;
  username: string;
  body: string;
  parent_id: number | null;
  created_at: string;
  likes: number;
};

export function CommentsPanel({ target }: { target: string }) {
  const profile = useVibe((s) => s.profile);
  const setAuthOpen = useVibe((s) => s.setAuthOpen);

  const [comments, setComments] = useState<CommentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState("");
  const [replyTo, setReplyTo] = useState<CommentRow | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<{ kind: "tag" | "user"; value: string } | null>(null);
  const { toast } = useToast();

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/comments?target=${encodeURIComponent(target)}`);
      const data = await res.json().catch(() => ({}));
      if (data.ok) setComments(data.comments || []);
    } catch {
      // offline
    } finally {
      setLoading(false);
    }
  }, [target]);

  useEffect(() => {
    load();
  }, [load]);

  async function send() {
    const body = draft.trim();
    if (!body || sending) return;
    if (!profile) {
      setAuthOpen(true);
      return;
    }
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          target,
          body,
          parentId: replyTo?.id ?? null,
          username: profile.username,
          token: profile.token,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setDraft("");
        setReplyTo(null);
        await load();
        toast({ title: "Comment posted" });
      } else {
        if (data.needAuth) setAuthOpen(true);
        setError(data.error || "Could not post. Try again.");
      }
    } catch {
      setError("No internet connection. Try again.");
    } finally {
      setSending(false);
    }
  }

  async function likeComment(c: CommentRow) {
    if (!profile) {
      setAuthOpen(true);
      return;
    }
    try {
      const res = await fetch("/api/react", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          target: `comment:${c.id}`,
          value: 1,
          username: profile.username,
          token: profile.token,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.ok) {
        setComments((cur) => cur.map((x) => (x.id === c.id ? { ...x, likes: data.likes } : x)));
      }
    } catch {
      // offline
    }
  }

  // tapping a #hashtag or @mention filters the visible comments
  const handleTag = (tag: string) =>
    setFilter(tag.startsWith("@") ? { kind: "user", value: tag } : { kind: "tag", value: tag });

  // group replies under their parents
  const roots = comments.filter((c) => !c.parent_id);
  const repliesOf = (id: number) => comments.filter((c) => c.parent_id === id);

  const visible = (list: CommentRow[]) =>
    !filter
      ? list
      : list.filter((c) =>
          filter.kind === "user"
            ? c.username === filter.value.replace("@", "").toLowerCase()
            : c.body.toLowerCase().includes(filter.value.toLowerCase()),
        );

  const filterChip = filter ? (
    <button
      onClick={() => setFilter(null)}
      className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-medium text-amber-500"
    >
      Showing {filter.value} <X className="h-3 w-3" />
    </button>
  ) : null;

  const input = profile ? (
    <div className="space-y-2">
      {replyTo && (
        <div className="flex items-center justify-between rounded-lg bg-muted px-3 py-1.5 text-xs text-muted-foreground">
          <span>
            Replying to <span className="font-medium text-foreground">@{replyTo.username}</span>
          </span>
          <button onClick={() => setReplyTo(null)} aria-label="Cancel reply">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
      <Textarea
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder={
          replyTo
            ? `Reply to @${replyTo.username}… use @name and #hashtags too`
            : "Share your thoughts… use @name to mention someone, #tag to start a topic"
        }
        rows={2}
        maxLength={600}
      />
      <div className="flex items-center justify-between">
        <span className="text-[11px] text-muted-foreground">{draft.length}/600</span>
        <Button
          size="sm"
          onClick={send}
          disabled={sending || !draft.trim()}
          className="btn-gold font-bold text-[#241604]"
        >
          {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Post"}
        </Button>
      </div>
    </div>
  ) : (
    <button
      onClick={() => setAuthOpen(true)}
      className="flex w-full items-center justify-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/[0.08] px-4 py-3 text-sm font-medium text-amber-500 transition-colors hover:bg-amber-500/[0.15]"
    >
      <UserRoundPlus className="h-4 w-4" /> Join to comment — it takes 5 seconds
    </button>
  );

  return (
    <div className="space-y-3 border-t border-border/60 pt-4">
      {loading ? (
        <div className="flex justify-center py-4">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <>
          {filterChip}
          {comments.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No comments yet — be the first voice here.
            </p>
          ) : (
            <ul className="space-y-3">
              {visible(roots).map((c) => (
                <li key={c.id} className="space-y-2">
                  <CommentBubble
                    c={c}
                    onReply={() => (profile ? setReplyTo(c) : setAuthOpen(true))}
                    onLike={() => likeComment(c)}
                    onTag={handleTag}
                  />
                  {repliesOf(c.id).length > 0 && (
                    <ul className="ml-6 space-y-2 border-l border-border/60 pl-3">
                      {visible(repliesOf(c.id)).map((r) => (
                        <li key={r.id}>
                          <CommentBubble c={r} onLike={() => likeComment(r)} onTag={handleTag} />
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {error && <p className="text-sm text-destructive">{error}</p>}
      {input}
    </div>
  );
}

function CommentBubble({
  c,
  onReply,
  onLike,
  onTag,
}: {
  c: CommentRow;
  onReply?: () => void;
  onLike?: () => void;
  onTag?: (tag: string) => void;
}) {
  const me = useVibe((s) => s.profile?.username);
  return (
    <div className="rounded-xl border border-border/60 bg-card px-3.5 py-2.5">
      <p className="flex flex-wrap items-baseline gap-x-2 text-xs">
        <span className={cn("font-semibold", me === c.username ? "text-violet-300" : "text-foreground/85")}>
          @{c.username}
        </span>
        <span className="text-muted-foreground">{timeAgo(c.created_at)}</span>
      </p>
      <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
        <RichText text={c.body} onTag={onTag} />
      </p>
      <div className="mt-1.5 flex items-center gap-3">
        {onLike && (
          <button
            onClick={onLike}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground transition-colors hover:text-amber-500"
          >
            <ThumbsUp className="h-3 w-3" /> {c.likes > 0 ? c.likes : ""}
          </button>
        )}
        {onReply && (
          <button
            onClick={onReply}
            className="text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Reply
          </button>
        )}
      </div>
    </div>
  );
}

// ---- follow ---------------------------------------------------------------

export function FollowButton({ username, compact }: { username: string; compact?: boolean }) {
  const profile = useVibe((s) => s.profile);
  const setAuthOpen = useVibe((s) => s.setAuthOpen);
  const [followers, setFollowers] = useState(0);
  const [following, setFollowing] = useState(false);
  const [exists, setExists] = useState(false);
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const params = new URLSearchParams({ username });
        if (profile) {
          params.set("me", profile.username);
          params.set("token", profile.token);
        }
        const res = await fetch(`/api/follow?${params.toString()}`);
        const data = await res.json().catch(() => ({}));
        if (alive && data.ok) {
          setFollowers(data.followers);
          setFollowing(data.isFollowing);
          setExists(data.exists);
        }
      } catch {
        // offline
      }
    })();
    return () => {
      alive = false;
    };
  }, [username, profile?.username, profile?.token]);

  if (!exists && !profile) return null; // writer has no account yet — hide quietly

  async function toggle() {
    if (!profile) {
      setAuthOpen(true);
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          target: username,
          action: following ? "unfollow" : "follow",
          username: profile.username,
          token: profile.token,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.ok) {
        setFollowers(data.followers);
        setFollowing(data.isFollowing);
        if (!following) toast({ title: `Following @${username}`, description: "Their new stories will find you." });
      } else if (data.needAuth) {
        setAuthOpen(true);
      }
    } catch {
      // offline
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      onClick={toggle}
      disabled={busy}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-medium transition-colors disabled:opacity-60",
        compact ? "px-2.5 py-1 text-[11px]" : "px-3.5 py-1.5 text-xs",
        following
          ? "border-border/60 bg-muted text-muted-foreground"
          : "border-violet-500/50 bg-violet-500/10 text-violet-300 hover:bg-violet-500/20",
      )}
    >
      {busy ? (
        <Loader2 className="h-3 w-3 animate-spin" />
      ) : following ? (
        "Following"
      ) : (
        <>
          <UserRoundPlus className="h-3 w-3" /> Follow{followers > 0 ? ` · ${followers}` : ""}
        </>
      )}
    </button>
  );
}

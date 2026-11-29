"use client";

// ============================================================
// TikTok-style social kit for Short Dramas.
// · Heart  — like the drama (same tap again un-likes)
// · Chat   — comment thread in a bottom sheet
// Targets look like "short:<slug>" and ride the exact same
// accounts + comments + reactions system the rest of VibeTales
// uses (Postgres-backed, join takes 5 seconds).
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react";
import { Heart, MessageCircle, Share2 } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { CommentsPanel, useReactions } from "@/components/vibetales/social";
import { cn } from "@/lib/utils";

export function shortsTarget(slug: string): string {
  return `short:${slug}`;
}

/** Like state + comment count + sheet control for one drama. */
export function useShortSocial(slug: string, enabled = true) {
  const target = shortsTarget(slug);
  const { state, send } = useReactions(target, enabled);
  const [commentCount, setCommentCount] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [burst, setBurst] = useState(false);
  const burstTimer = useRef<number | null>(null);

  const loadCount = useCallback(() => {
    if (!enabled) return;
    fetch(`/api/comments?target=${encodeURIComponent(target)}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok) setCommentCount((d.comments ?? []).length);
      })
      .catch(() => {
        // offline — keep the last count
      });
  }, [target, enabled]);

  useEffect(() => {
    loadCount();
  }, [loadCount]);

  // like-only semantics: a double-tap never un-likes by accident
  const like = useCallback(() => {
    if (state.mine !== 1) {
      send(1);
      setBurst(true);
      if (burstTimer.current) window.clearTimeout(burstTimer.current);
      burstTimer.current = window.setTimeout(() => setBurst(false), 750);
    }
  }, [state.mine, send]);

  const openSheet = useCallback(() => setSheetOpen(true), []);
  const closeSheet = useCallback(() => {
    setSheetOpen(false);
    loadCount();
  }, [loadCount]);

  return { state, like, commentCount, sheetOpen, openSheet, closeSheet, burst };
}

/** The heart + chat pair for the right rail of a player / feed panel. */
export function ShortsSocialButtons({
  slug,
  enabled = true,
  social: external,
}: {
  slug: string;
  enabled?: boolean;
  /** pass an existing useShortSocial() instance to avoid double fetches */
  social?: ReturnType<typeof useShortSocial>;
}) {
  const internal = useShortSocial(slug, external ? false : enabled);
  const social = external ?? internal;
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex flex-col items-center gap-0.5">
        <button
          onClick={social.like}
          className="relative flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white backdrop-blur transition-colors hover:bg-black/60"
          aria-label={social.state.mine === 1 ? "Unlike this drama" : "Like this drama"}
          title="Like"
        >
          <Heart
            className={cn(
              "h-5 w-5 transition-colors",
              social.state.mine === 1 && "fill-rose-500 text-rose-500",
            )}
          />
          {social.burst && (
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <Heart className="h-10 w-10 fill-rose-500 text-rose-500 [animation:vt-heart-pop_0.75s_ease-out_1]" />
            </span>
          )}
        </button>
        <span className="text-[10px] font-bold text-white/85">
          {social.state.likes > 0 ? social.state.likes : "Like"}
        </span>
      </div>

      <div className="flex flex-col items-center gap-0.5">
        <button
          onClick={social.openSheet}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white backdrop-blur transition-colors hover:bg-black/60"
          aria-label="Comments"
          title="Comments"
        >
          <MessageCircle className="h-5 w-5" />
        </button>
        <span className="text-[10px] font-bold text-white/85">
          {social.commentCount > 0 ? social.commentCount : "Chat"}
        </span>
      </div>

      {/* share — native sheet on phones (WhatsApp / FB / IG ride it), copy-link elsewhere */}
      <ShortsShareButton slug={slug} />
    </div>
  );
}

/** TikTok-style share: opens the native share sheet where one exists
 *  (mobile browsers surface WhatsApp / Facebook / Instagram in it),
 *  otherwise copies the drama link with a visible confirmation. */
export function ShortsShareButton({ slug, title }: { slug: string; title?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const share = useCallback(async () => {
    const link = `${window.location.origin}/shorts/${slug}`;
    const text = title ? `${title} — watch free on VibeTales` : "Watch this drama free on VibeTales";
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: title ?? "VibeTales", text, url: link });
        return; // sheet handled it — done
      } catch (err) {
        // user closed the sheet: don't punish them with a copy toast
        if ((err as DOMException)?.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      window.prompt("Copy this link:", link);
      return;
    }
    setCopied(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1600);
  }, [slug, title]);

  return (
    <div className="flex flex-col items-center gap-0.5">
      <button
        onClick={share}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/40 text-white backdrop-blur transition-colors hover:bg-black/60"
        aria-label="Share this drama"
        title="Share"
      >
        <Share2 className="h-5 w-5" />
      </button>
      <span className="text-[10px] font-bold text-white/85">{copied ? "Copied!" : "Share"}</span>
    </div>
  );
}

/** Bottom-sheet comment thread for one drama. */
export function ShortsCommentsSheet({
  slug,
  open,
  onClose,
}: {
  slug: string;
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Sheet open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <SheetContent
        side="bottom"
        className="rounded-t-3xl border-white/10 bg-[#120a1f] p-0 text-white"
      >
        <SheetHeader className="border-b border-white/10 px-5 py-3.5">
          <SheetTitle className="font-display text-base font-extrabold tracking-wide text-white">
            Drama chat
          </SheetTitle>
        </SheetHeader>
        <div className="max-h-[62dvh] overflow-y-auto px-4 pb-6 pt-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <CommentsPanel target={shortsTarget(slug)} />
        </div>
      </SheetContent>
    </Sheet>
  );
}

/** Double-tap / double-click detector: fires like() on the second tap. */
export function useDoubleTapLike(like: () => void, togglePlay: () => void) {
  const lastTapRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  return useCallback(() => {
    const now = Date.now();
    if (now - lastTapRef.current < 320) {
      // second tap inside the window — like it, cancel the pending toggle
      lastTapRef.current = 0;
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      like();
    } else {
      lastTapRef.current = now;
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        togglePlay();
      }, 320);
    }
  }, [like, togglePlay]);
}

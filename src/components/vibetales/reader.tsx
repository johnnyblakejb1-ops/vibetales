"use client";

// ============================================================
// Reader v2 — the episode theatre. Editorial serif column with a
// kinetic drop cap, a scroll-linked progress line, a broadcast
// cliffhanger card and the same battle-tested monetisation flow.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { useVibe } from "@/lib/store";
import { useMergedEpisodes, useSeriesUnlocked, useEpisodeSync } from "@/lib/episodes";
import { getSeries } from "@/content";
import { seriesIsMature } from "@/lib/genres";
import { SponsoredLink } from "./monetize";
import { ReactionButtons, CommentsPanel } from "./social";
import { MatureGate } from "./mature-gate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  Share2,
  Clock,
  MessageCircle,
  RefreshCw,
  Loader2,
  CheckCircle2,
  UserPlus,
  Gem,
  Download,
  BookMarked,
  Zap,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { site } from "@/config/site";
import { cn } from "@/lib/utils";

export function ReaderView({ id, ep }: { id: string; ep: number }) {
  const navigate = useVibe((s) => s.navigate);
  const setProgress = useVibe((s) => s.setProgress);
  const setPendingUnlock = useVibe((s) => s.setPendingUnlock);
  const profile = useVibe((s) => s.profile);
  const setAuthOpen = useVibe((s) => s.setAuthOpen);
  const refreshMyUnlocks = useVibe((s) => s.refreshMyUnlocks);
  const library = useVibe((s) => s.library);
  const saveToLibrary = useVibe((s) => s.saveToLibrary);
  const matureOk = useVibe((s) => s.matureOk);
  const { toast } = useToast();
  useEpisodeSync();

  const series = getSeries(id);
  const episodes = useMergedEpisodes(series);
  const storyUnlocked = useSeriesUnlocked(id);

  const meta = episodes.find((e) => e.n === ep);
  const staticBody = series?.episodes.find((e) => e.n === ep)?.body ?? "";
  const locked = !!meta?.locked && !storyUnlocked;

  const [extraBody, setExtraBody] = useState<string | null>(null);
  const [bodyState, setBodyState] = useState<"idle" | "loading" | "error">("idle");
  const [checking, setChecking] = useState(false);
  const [code, setCode] = useState("");
  const [redeeming, setRedeeming] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentCount, setCommentCount] = useState<number | null>(null);
  const [readProgress, setReadProgress] = useState(0);
  const bodyRef = useRef<HTMLDivElement>(null);

  // The episode's social target — likes and comments live here.
  const storyTarget = `story:${id}:ep:${ep}`;

  useEffect(() => {
    if (series && meta) {
      setProgress(series.id, ep);
      // Signed-in readers leave a footprint on the server, so the
      // Owner's @ dropdown can offer exactly the readers of this story.
      const p = useVibe.getState().profile;
      if (p) {
        void fetch("/api/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: p.username, token: p.token, seriesId: series.id, ep }),
          keepalive: true,
        }).catch(() => {});
      }
    }
    window.scrollTo({ top: 0 });
  }, [id, ep]); // eslint-disable-line react-hooks/exhaustive-deps

  // A reader whose unlock was granted by the Owner should land straight
  // in the text — re-check the account the moment a locked episode opens.
  useEffect(() => {
    if (locked && profile) void refreshMyUnlocks();
  }, [locked, profile, id, ep]); // eslint-disable-line react-hooks/exhaustive-deps

  // Remember where the reader is heading, so the Premium page can send
  // them straight back here after unlocking.
  useEffect(() => {
    if (locked) setPendingUnlock({ id, ep });
  }, [locked, id, ep, setPendingUnlock]);

  // Live comment count for the episode — visible on the button before
  // the reader even opens the thread.
  useEffect(() => {
    if (locked) return;
    let alive = true;
    fetch(`/api/comments?target=${encodeURIComponent(storyTarget)}`)
      .then((r) => r.json())
      .then((d) => {
        if (alive && d?.ok) setCommentCount((d.comments ?? []).length);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [storyTarget, locked]);

  // Owner-added episodes keep their text on the server — fetch when open.
  useEffect(() => {
    if (!meta?.extra || locked) {
      setExtraBody(null);
      return;
    }
    let alive = true;
    setBodyState("loading");
    const q = new URLSearchParams({ series: id, ep: String(ep) });
    if (profile) {
      q.set("u", profile.username);
      q.set("t", profile.token);
    }
    fetch(`/api/episodes/body?${q.toString()}`)
      .then(async (r) => ({ r, d: await r.json().catch(() => ({})) }))
      .then(({ r, d }) => {
        if (!alive) return;
        if (r.ok && d.ok) {
          setExtraBody(d.body as string);
          setBodyState("idle");
        } else {
          setExtraBody(null);
          setBodyState("error");
        }
      })
      .catch(() => {
        if (alive) {
          setExtraBody(null);
          setBodyState("error");
        }
      });
    return () => {
      alive = false;
    };
  }, [id, ep, locked, profile, meta?.extra]); // eslint-disable-line react-hooks/exhaustive-deps

  // scroll-linked reading progress (unlocked episodes only)
  useEffect(() => {
    if (locked) return;
    const onScroll = () => {
      const el = bodyRef.current;
      if (!el) return;
      const start = el.offsetTop - 120;
      const total = el.offsetHeight - window.innerHeight * 0.4;
      const p = total > 0 ? (window.scrollY - start) / total : 1;
      setReadProgress(Math.max(0, Math.min(1, p)));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [locked, id, ep, bodyState, extraBody]);

  if (!series || !meta) {
    return <p className="text-muted-foreground">Episode not found.</p>;
  }

  const paragraphs = (meta.extra ? extraBody ?? "" : staticBody).split("\n\n").filter(Boolean);
  const teaser = meta.extra ? meta.hook : paragraphs.slice(0, 2).join("\n\n");
  const prev = episodes.find((e) => e.n === ep - 1);
  const next = episodes.find((e) => e.n === ep + 1);
  const fullBody = meta.extra ? extraBody ?? "" : staticBody;
  const canSave = !locked && bodyState === "idle" && fullBody.trim().length > 0;
  const savedKey = `${id}:${ep}`;
  const alreadySaved = library.some((x) => x.key === savedKey);

  function saveOffline() {
    if (!series || !meta || !fullBody.trim()) return;
    saveToLibrary({
      key: savedKey,
      seriesId: series.id,
      seriesTitle: series.title,
      ep,
      epTitle: meta.title,
      minutes: meta.minutes,
      hook: meta.hook,
      body: fullBody,
      gradient: series.gradient,
      icon: series.icon,
      savedAt: new Date().toISOString(),
    });
    toast({
      title: alreadySaved ? "Saved again — fresh copy" : "Saved to your Library",
      description: "Find it on the Library tab at the bottom — it opens even offline.",
    });
  }

  async function share() {
    const text = `${series!.title} — Episode ${meta!.n}: ${meta!.title}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: text, text: `${text}\n\n${meta!.hook}`, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(`${text}\n${window.location.href}`);
        toast({ title: "Link copied", description: "Paste it in your WhatsApp status." });
      }
    } catch {
      // user cancelled
    }
  }

  async function checkNow() {
    setChecking(true);
    try {
      const ids = await refreshMyUnlocks();
      const got = ids.includes("*") || ids.includes(id);
      if (got) {
        toast({ title: "Unlocked — welcome back to the story!", description: "Continuing where you left off." });
      } else {
        toast({
          title: "Not unlocked yet",
          description: "Payments are confirmed on WhatsApp. Try again in a few minutes.",
        });
      }
    } finally {
      setChecking(false);
    }
  }

  async function redeem() {
    if (!profile) {
      setAuthOpen(true);
      return;
    }
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setRedeeming(true);
    try {
      const res = await fetch("/api/unlocks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "redeem", username: profile.username, token: profile.token, code: clean }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        await refreshMyUnlocks();
        setCode("");
        toast({ title: "Unlocked!", description: "The whole story is open on your account — any phone you sign in on." });
      } else {
        toast({ title: data.error || "Could not use that code.", variant: "destructive" });
      }
    } catch {
      toast({ title: "No internet connection. Try again.", variant: "destructive" });
    } finally {
      setRedeeming(false);
    }
  }

  const waText = encodeURIComponent(
    profile
      ? `Hi VibeTales! I just sent ${site.momo.price} ${site.momo.currency} to ${site.momo.number} to unlock "${series.title}". My reader name is @${profile.username}. Transaction ID: `
      : `Hi VibeTales! I just sent ${site.momo.price} ${site.momo.currency} to ${site.momo.number} to unlock "${series.title}". Transaction ID: `,
  );

  return (
    <article className="mx-auto max-w-2xl">
      {seriesIsMature(id) && !matureOk && (
        <MatureGate onDecline={() => navigate({ name: "series", id })} />
      )}

      {/* scroll-linked broadcast line */}
      {!locked && (
        <div className="fixed inset-x-0 top-0 z-50 h-[3px] bg-transparent">
          <div
            className="h-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400 shadow-[0_0_12px_oklch(0.67_0.26_315/0.9)]"
            style={{ width: `${Math.round(readProgress * 100)}%` }}
          />
        </div>
      )}

      <button
        onClick={() => navigate({ name: "series", id: series.id })}
        className="mb-6 flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> {series.title}
      </button>

      {/* episode masthead */}
      <header className="relative overflow-hidden rounded-3xl border border-white/[0.09] bg-white/[0.02] p-6 sm:p-8">
        <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${series.gradient} opacity-[0.22]`} />
        <div className="scanlines pointer-events-none absolute inset-0 opacity-20" />
        <div className="relative">
          <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.3em] text-amber-300/90">
            <span className="rounded border border-amber-400/30 bg-amber-400/[0.08] px-1.5 py-0.5">
              EP {String(meta.n).padStart(2, "0")}
            </span>
            Episode {meta.n} of {episodes.length}
          </p>
          <h1 className="mt-3 font-display text-2xl font-extrabold leading-tight sm:text-4xl">
            {meta.title}
          </h1>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5 text-cyan-300" /> {meta.minutes} min read
          </p>
        </div>
      </header>

      {locked ? (
        <div className="mt-7">
          <div className="whitespace-pre-line font-serif text-[15.5px] leading-7 text-foreground/90">{teaser}</div>
          <div className="relative mt-6 overflow-hidden rounded-3xl border border-amber-500/30 bg-gradient-to-b from-amber-500/10 to-transparent p-6">
            <div className="scanlines pointer-events-none absolute inset-0 opacity-20" />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-background/80 to-transparent" />
            <div className="relative mx-auto mt-2 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/15">
              <Lock className="h-6 w-6 text-amber-400" />
            </div>
            <p className="relative mt-4 text-center font-display text-lg font-bold">This gate is closed</p>
            <p className="relative mt-1.5 text-center text-sm text-muted-foreground">
              One payment of {site.momo.price} {site.momo.currency} opens the{" "}
              <span className="font-semibold text-foreground">whole story</span> — every episode, now and in
              future, on all your phones.
            </p>

            {!profile ? (
              <div className="relative mt-6 space-y-3 text-center">
                <Button
                  onClick={() => setAuthOpen(true)}
                  className="btn-gold w-full font-bold"
                >
                  <UserPlus className="mr-1.5 h-4 w-4" /> Join free first — it takes 20 seconds
                </Button>
                <p className="text-xs text-muted-foreground">
                  Your <span className="font-semibold text-foreground">@name</span> is how we find you and open
                  this story after payment.
                </p>
              </div>
            ) : (
              <ol className="relative mt-6 space-y-3 text-sm">
                {[
                  <>
                    Send{" "}
                    <strong>
                      {site.momo.price} {site.momo.currency}
                    </strong>{" "}
                    to MTN MoMo <strong>{site.momo.number}</strong> ({site.momo.name}).
                  </>,
                  <>
                    Tap WhatsApp — your name <strong>@{profile.username}</strong> is already in the message.
                  </>,
                  <>After we confirm, press &quot;I&apos;ve paid — check now&quot;. The story opens on your account.</>,
                ].map((step, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500/15 font-mono text-[11px] font-bold text-amber-400">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            )}

            {profile && (
              <div className="relative mt-5 flex flex-col gap-2">
                <a
                  href={`https://wa.me/${site.whatsapp}?text=${waText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 text-sm font-semibold text-white transition-colors hover:bg-emerald-500"
                >
                  <MessageCircle className="h-4 w-4" /> Send payment proof on WhatsApp
                </a>
                <Button
                  onClick={checkNow}
                  disabled={checking}
                  className="btn-gold font-bold"
                >
                  {checking ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-1.5 h-4 w-4" />}
                  I&apos;ve paid — check now
                </Button>
              </div>
            )}

            <div className="relative mt-5 flex items-end gap-2 border-t border-amber-500/15 pt-5">
              <div className="flex-1 space-y-1">
                <label htmlFor="reader-code" className="text-[11px] font-medium text-muted-foreground">
                  Have an unlock code?
                </label>
                <Input
                  id="reader-code"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="VIBE-XXXX"
                  className="h-9 font-mono uppercase"
                  autoCapitalize="characters"
                />
              </div>
              <Button variant="outline" onClick={redeem} disabled={redeeming || !code.trim()} className="h-9">
                {redeeming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Gem className="mr-1 h-3.5 w-3.5" />}
                Use code
              </Button>
            </div>
          </div>
        </div>
      ) : bodyState === "loading" ? (
        <div className="mt-10 flex justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-fuchsia-400" />
        </div>
      ) : bodyState === "error" ? (
        <div className="mt-8 rounded-2xl border border-destructive/40 bg-destructive/10 p-5 text-center">
          <p className="text-sm text-destructive">This episode could not load.</p>
          <Button variant="outline" size="sm" onClick={() => window.location.reload()} className="mt-3">
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" /> Retry
          </Button>
        </div>
      ) : (
        <>
          {/* the text — editorial serif with a kinetic drop cap */}
          <div ref={bodyRef} className="mt-7 space-y-5">
            {paragraphs.map((p, i) => (
              <p
                key={i}
                className={cn(
                  "whitespace-pre-line font-serif text-[16.5px] leading-[1.85] text-foreground/92",
                  i === 0 && "dropcap",
                )}
              >
                {p}
              </p>
            ))}
          </div>

          {meta.extra && (
            <p className="mt-6 flex items-center gap-1.5 text-xs text-emerald-500">
              <CheckCircle2 className="h-3.5 w-3.5" /> Fresh from the Owner&apos;s desk — episode {meta.n}.
            </p>
          )}

          {/* cliffhanger — end of transmission */}
          <div className="relative mt-9 overflow-hidden rounded-2xl border border-rose-500/25 bg-gradient-to-br from-rose-500/[0.08] to-transparent p-5">
            <div className="scanlines pointer-events-none absolute inset-0 opacity-20" />
            <p className="relative flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-rose-400">
              <Zap className="h-3.5 w-3.5" /> Cliffhanger · transmission ends
            </p>
            <p className="relative mt-2 text-[15px] font-medium leading-relaxed">{meta.hook}</p>
          </div>

          {/* next / prev — bold edge navigation */}
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            {prev ? (
              <button
                onClick={() => navigate({ name: "reader", id: series.id, ep: prev.n })}
                className="glass card-neon group rounded-2xl p-4 text-left"
              >
                <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                  <ArrowLeft className="h-3 w-3" /> Previous
                </p>
                <p className="mt-1.5 truncate font-display text-sm font-bold">Ep {prev.n} · {prev.title}</p>
              </button>
            ) : (
              <button
                onClick={() => navigate({ name: "series", id: series.id })}
                className="glass card-neon rounded-2xl p-4 text-left"
              >
                <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                  <ArrowLeft className="h-3 w-3" /> Back to
                </p>
                <p className="mt-1.5 truncate font-display text-sm font-bold">All episodes</p>
              </button>
            )}
            {next ? (
              <button
                onClick={() => navigate({ name: "reader", id: series.id, ep: next.n })}
                className={cn(
                  "group rounded-2xl p-4 text-right transition-all",
                  next.locked && !storyUnlocked
                    ? "border border-amber-500/30 bg-amber-500/[0.07] hover:border-amber-500/60"
                    : "btn-neon",
                )}
              >
                <p className={cn("flex items-center justify-end gap-1 text-[10px] font-bold uppercase tracking-[0.2em]", next.locked && !storyUnlocked ? "text-amber-400" : "text-white/75")}>
                  {next.locked && !storyUnlocked ? (
                    <>
                      <Lock className="h-3 w-3" /> Locked — 500 FCFA
                    </>
                  ) : (
                    <>Next episode <ArrowRight className="h-3 w-3" /></>
                  )}
                </p>
                <p className={cn("mt-1.5 truncate font-display text-sm font-bold", next.locked && !storyUnlocked && "text-amber-200")}>
                  Ep {next.n} · {next.title}
                </p>
              </button>
            ) : (
              <button onClick={share} className="glass card-neon rounded-2xl p-4 text-right">
                <p className="flex items-center justify-end gap-1 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                  The end <Share2 className="h-3 w-3" />
                </p>
                <p className="mt-1.5 truncate font-display text-sm font-bold">Share this story</p>
              </button>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={saveOffline} disabled={!canSave} className="h-11 rounded-xl">
              {alreadySaved ? (
                <>
                  <BookMarked className="mr-1.5 h-4 w-4 text-emerald-400" /> In your Library
                </>
              ) : (
                <>
                  <Download className="mr-1.5 h-4 w-4" /> Save offline
                </>
              )}
            </Button>
            <Button variant="secondary" onClick={share} className="h-11 rounded-xl">
              <Share2 className="mr-1.5 h-4 w-4" /> Share this episode
            </Button>
          </div>

          <div className="mt-5">
            <SponsoredLink label="Sponsored: today's picks" />
          </div>

          {/* reactions + comments */}
          <div className="mt-8">
            <ReactionButtons
              target={storyTarget}
              size="sm"
              commentCount={commentCount ?? undefined}
              onToggleComments={() => setCommentsOpen((o) => !o)}
            />
            {commentsOpen && (
              <div className="mt-3">
                <CommentsPanel target={storyTarget} />
              </div>
            )}
          </div>
        </>
      )}
    </article>
  );
}

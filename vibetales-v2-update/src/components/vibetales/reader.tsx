"use client";

import { useEffect, useState } from "react";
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
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { site } from "@/config/site";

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
      <button
        onClick={() => navigate({ name: "series", id: series.id })}
        className="mb-5 flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> {series.title}
      </button>

      <header className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-amber-500">
          Episode {meta.n} of {episodes.length}
        </p>
        <h1 className="text-2xl font-bold leading-tight sm:text-3xl">{meta.title}</h1>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Clock className="h-3.5 w-3.5" /> {meta.minutes} min read
        </p>
      </header>

      {locked ? (
        <div className="mt-6">
          <div className="whitespace-pre-line font-serif text-[15.5px] leading-7 text-foreground/90">{teaser}</div>
          <div className="relative mt-4 overflow-hidden rounded-2xl border border-amber-500/30 bg-gradient-to-b from-amber-500/10 to-transparent p-6">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-background/80 to-transparent" />
            <div className="mx-auto mt-2 flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/15">
              <Lock className="h-5 w-5 text-amber-500" />
            </div>
            <p className="mt-3 text-center text-sm font-semibold">This episode is locked</p>
            <p className="mt-1 text-center text-sm text-muted-foreground">
              One payment of {site.momo.price} {site.momo.currency} opens the{" "}
              <span className="font-semibold text-foreground">whole story</span> — every episode, now and in
              future, on all your phones.
            </p>

            {!profile ? (
              <div className="mt-5 space-y-3 text-center">
                <Button
                  onClick={() => setAuthOpen(true)}
                  className="w-full bg-amber-500 font-semibold text-black hover:bg-amber-400"
                >
                  <UserPlus className="mr-1.5 h-4 w-4" /> Join free first — it takes 20 seconds
                </Button>
                <p className="text-xs text-muted-foreground">
                  Your <span className="font-semibold text-foreground">@name</span> is how we find you and open
                  this story after payment.
                </p>
              </div>
            ) : (
              <ol className="mt-5 space-y-2.5 text-sm">
                <li className="flex gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-[11px] font-bold text-amber-500">
                    1
                  </span>
                  <span>
                    Send{" "}
                    <strong>
                      {site.momo.price} {site.momo.currency}
                    </strong>{" "}
                    to MTN MoMo <strong>{site.momo.number}</strong> ({site.momo.name}).
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-[11px] font-bold text-amber-500">
                    2
                  </span>
                  <span>
                    Tap WhatsApp — your name <strong>@{profile.username}</strong> is already in the message.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-[11px] font-bold text-amber-500">
                    3
                  </span>
                  <span>After we confirm, press &quot;I&apos;ve paid — check now&quot;. The story opens on your account.</span>
                </li>
              </ol>
            )}

            {profile && (
              <div className="mt-4 flex flex-col gap-2">
                <a
                  href={`https://wa.me/${site.whatsapp}?text=${waText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-600 text-sm font-semibold text-white transition-colors hover:bg-emerald-500"
                >
                  <MessageCircle className="h-4 w-4" /> Send payment proof on WhatsApp
                </a>
                <Button
                  onClick={checkNow}
                  disabled={checking}
                  className="bg-amber-500 font-semibold text-black hover:bg-amber-400"
                >
                  {checking ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-1.5 h-4 w-4" />}
                  I&apos;ve paid — check now
                </Button>
              </div>
            )}

            <div className="mt-4 flex items-end gap-2 border-t border-amber-500/15 pt-4">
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
          <Loader2 className="h-6 w-6 animate-spin text-amber-500" />
        </div>
      ) : bodyState === "error" ? (
        <div className="mt-8 rounded-xl border border-destructive/40 bg-destructive/10 p-5 text-center">
          <p className="text-sm text-destructive">This episode could not load.</p>
          <Button variant="outline" size="sm" onClick={() => window.location.reload()} className="mt-3">
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" /> Retry
          </Button>
        </div>
      ) : (
        <>
          <div className="mt-6 space-y-4">
            {paragraphs.slice(0, 3).map((p, i) => (
              <p key={i} className="whitespace-pre-line font-serif text-[15.5px] leading-7 text-foreground/90">
                {p}
              </p>
            ))}
          </div>

          {paragraphs.length > 3 && (
            <div className="space-y-4">
              {paragraphs.slice(3).map((p, i) => (
                <p key={i} className="whitespace-pre-line font-serif text-[15.5px] leading-7 text-foreground/90">
                  {p}
                </p>
              ))}
            </div>
          )}

          {meta.extra && (
            <p className="mt-6 flex items-center gap-1.5 text-xs text-emerald-500">
              <CheckCircle2 className="h-3.5 w-3.5" /> Fresh from the Owner&apos;s desk — episode {meta.n}.
            </p>
          )}

          <div className="mt-8 rounded-xl border border-rose-500/25 bg-rose-500/[0.05] p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-rose-500">Cliffhanger</p>
            <p className="mt-1.5 text-sm font-medium leading-relaxed">{meta.hook}</p>
          </div>

          <div className="mt-6 flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              {prev ? (
                <Button
                  variant="outline"
                  onClick={() => navigate({ name: "reader", id: series.id, ep: prev.n })}
                >
                  <ArrowLeft className="mr-1 h-4 w-4" /> Episode {prev.n}
                </Button>
              ) : (
                <Button variant="outline" onClick={() => navigate({ name: "series", id: series.id })}>
                  All episodes
                </Button>
              )}
              {next ? (
                <Button
                  onClick={() => navigate({ name: "reader", id: series.id, ep: next.n })}
                  className="bg-amber-500 font-semibold text-black hover:bg-amber-400"
                >
                  {next.locked && !storyUnlocked ? (
                    <>
                      <Lock className="mr-1 h-4 w-4" /> Next: locked
                    </>
                  ) : (
                    <>
                      Episode {next.n} <ArrowRight className="ml-1 h-4 w-4" />
                    </>
                  )}
                </Button>
              ) : (
                <Button variant="outline" onClick={share}>
                  <Share2 className="mr-1 h-4 w-4" /> Share the end
                </Button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="secondary" onClick={saveOffline} disabled={!canSave}>
                {alreadySaved ? (
                  <>
                    <BookMarked className="mr-1.5 h-4 w-4 text-emerald-500" /> In your Library
                  </>
                ) : (
                  <>
                    <Download className="mr-1.5 h-4 w-4" /> Save offline
                  </>
                )}
              </Button>
              <Button variant="secondary" onClick={share}>
                <Share2 className="mr-1.5 h-4 w-4" /> Share this episode
              </Button>
            </div>
            <SponsoredLink label="Sponsored: today's picks" />
          </div>

          {/* reactions + comments — the same living room the jokes have */}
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

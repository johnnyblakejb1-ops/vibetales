"use client";

import { useState } from "react";
import { PageShell } from "@/components/vibetales/page-chrome";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useVibe } from "@/lib/store";
import { GENRES } from "@/lib/genres";
import { GenreIcon } from "@/components/vibetales/genre-icon";
import { cn } from "@/lib/utils";
import { Loader2, PenLine, Send, PartyPopper, ShieldCheck, AtSign } from "lucide-react";

const CATEGORIES = ["Drama", "Drama / Movie", "Short story", "Jokes", "Thriller", "Romance", "Other"];
const DRAMA_CATEGORY = "Drama / Movie";

export default function WritePage() {
  const profile = useVibe((s) => s.profile);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [category, setCategory] = useState("Drama");
  const [genre, setGenre] = useState("Romance");
  const [body, setBody] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [dramaDesc, setDramaDesc] = useState("");
  const [website, setWebsite] = useState(""); // honeypot — humans never see or fill this
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const isDrama = category === DRAMA_CATEGORY;
  const chars = body.length;
  const canSend = isDrama
    ? title.trim().length >= 3 &&
      author.trim().length >= 2 &&
      /^https?:\/\/.+/i.test(videoUrl.trim()) &&
      dramaDesc.trim().length >= 10 &&
      !sending
    : title.trim().length >= 3 && author.trim().length >= 2 && body.trim().length >= 100 && !sending;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSend) return;
    setSending(true);
    setError("");
    try {
      const res = await fetch(isDrama ? "/api/dramas" : "/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isDrama
            ? {
                title,
                addedBy: author,
                whatsapp,
                description: dramaDesc,
                videoUrl,
                website,
              }
            : {
                title,
                author,
                whatsapp,
                category,
                genre,
                body,
                website,
                username: profile?.username ?? null,
                token: profile?.token ?? null,
              },
        ),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setSent(true);
      } else {
        setError(data.error || "Could not send your story. Please try again.");
      }
    } catch {
      setError("No internet connection. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <PageShell backLabel="Back to stories">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.09] bg-white/[0.02] p-6 sm:p-8">
          <div className="pointer-events-none absolute -right-14 -top-20 h-52 w-52 rounded-full bg-[radial-gradient(circle,oklch(0.72_0.19_328/0.4),transparent_65%)] blur-3xl" />
          <div className="scanlines pointer-events-none absolute inset-0 opacity-20" />
          <div className="relative">
            <p className="eyebrow mb-2">The writer programme</p>
            <h1 className="flex items-center gap-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              <PenLine className="h-8 w-8 text-fuchsia-400" />
              <span className="grad-kinetic">Write for VibeTales</span>
            </h1>
            <p className="mt-2 max-w-lg text-sm text-muted-foreground">
              Your story could be read by thousands — and make you money.
            </p>
          </div>
        </div>

        {sent ? (
          <div className="glass glass-top rounded-3xl border-emerald-500/30 p-6 text-center">
            <PartyPopper className="mx-auto h-10 w-10 text-emerald-400" />
            <h2 className="mt-3 text-xl font-bold">{isDrama ? "Drama sent!" : "Story sent!"}</h2>
            <div className="mt-3 space-y-2 text-sm leading-relaxed text-muted-foreground">
              {isDrama ? (
                <p>
                  Thank you, <span className="font-semibold text-foreground">{author.trim()}</span>. The
                  owner will watch your drama and, if it fits, it plays on Drama Series with your name
                  on it. We reach you on WhatsApp either way.
                </p>
              ) : (
                <p>
                  Thank you, <span className="font-semibold text-foreground">{author.trim()}</span>. Our
                  team reads every story and replies on WhatsApp.
                </p>
              )}
              <p>
                <span className="font-semibold text-foreground">If your story is a hit:</span> we sell
                it as premium and split the money with you — we agree on everything on WhatsApp first.
              </p>
              <p>
                <span className="font-semibold text-foreground">If it&apos;s not selected:</span> we may
                still publish it free in Community Stories with your name credited.
              </p>
              <p className="text-xs">One story per send — you can come back and send more anytime.</p>
            </div>
            <Button
              onClick={() => {
                setSent(false);
                setTitle("");
                setBody("");
                setVideoUrl("");
                setDramaDesc("");
              }}
              className="mt-5 btn-gold font-bold text-[#241604]"
            >
              Send another story
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div className="glass glass-top rounded-2xl border-white/[0.08] p-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="title">Story title</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. The Landlord's Son"
                    maxLength={120}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="author">Your pen name</Label>
                  <Input
                    id="author"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="How readers will know you"
                    maxLength={60}
                    required
                  />
                  {profile && (
                    <p className="flex items-center gap-1 text-[11px] text-amber-500">
                      <AtSign className="h-3 w-3" /> Posting with your account @{profile.username} — readers
                      will be able to follow you.
                    </p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="whatsapp">
                    WhatsApp number <span className="text-muted-foreground">(recommended)</span>
                  </Label>
                  <Input
                    id="whatsapp"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="e.g. 6XX XXX XXX"
                    inputMode="tel"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    So we can reach you if your story is chosen.
                  </p>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="category">Category</Label>
                  <select
                    id="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c} className="bg-card text-foreground">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {!isDrama && (
                <div className="space-y-1.5">
                  <Label>Genre</Label>
                  <div className="flex flex-wrap gap-2">
                    {GENRES.map((g) => {
                      const active = genre === g.name;
                      return (
                        <button
                          type="button"
                          key={g.name}
                          onClick={() => setGenre(g.name)}
                          className={cn(
                            "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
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
                  <p className="text-[11px] text-muted-foreground">
                    Pick the shelf your story belongs on — readers browse by
                    genre. Mature stories are marked 18+ and sit behind an age
                    check for grown-up readers only.
                  </p>
                </div>
              )}

              {isDrama ? (
                <>
                  <div className="space-y-1.5">
                    <Label htmlFor="videoUrl">Video link</Label>
                    <Input
                      id="videoUrl"
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      placeholder="https://youtube.com/watch?v=… or a direct .mp4 link"
                      inputMode="url"
                      required
                    />
                    <p className="text-[11px] text-muted-foreground">
                      Upload your video to YouTube (unlisted is fine), Google Drive (share as
                      &quot;Anyone with the link&quot;) or any host that gives you a direct link, then
                      paste it here. It must be your own video.
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="dramaDesc">What is it about?</Label>
                    <Textarea
                      id="dramaDesc"
                      value={dramaDesc}
                      onChange={(e) => setDramaDesc(e.target.value)}
                      placeholder="Two or three teasing lines — the hook that makes people press play."
                      rows={4}
                      required
                    />
                  </div>
                </>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="body">Your story</Label>
                    <span className={`text-[11px] ${chars >= 100 ? "text-muted-foreground" : "text-amber-500"}`}>
                      {chars.toLocaleString()} characters
                    </span>
                  </div>
                  <Textarea
                    id="body"
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Start writing… or paste your full story here. Take your space — drama, twists, cliffhangers, we love them all."
                    rows={14}
                    className="min-h-[240px] leading-relaxed"
                    required
                  />
                  <p className="text-[11px] text-muted-foreground">
                    It must be your own story — never copied from a book, movie or another writer.
                  </p>
                </div>
              )}

              {/* Honeypot field — hidden from real people, catches bots */}
              <input
                type="text"
                name="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="pointer-events-none absolute h-0 w-0 opacity-0"
              />
            </div>

            {error && (
              <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {error}
              </p>
            )}

            <Button
              type="submit"
              disabled={!canSend}
              className="btn-gold h-12 w-full rounded-xl font-display text-base font-bold tracking-wide"
            >
              {sending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sending your story…
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" /> {isDrama ? "Send my drama" : "Send my story"}
                </>
              )}
            </Button>

            <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-300" />
              Your story stays yours. Nothing is published without approval, and if we sell it as
              premium, we agree on your share on WhatsApp first.
            </p>
          </form>
        )}
      </div>
    </PageShell>
  );
}

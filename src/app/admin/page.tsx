"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PageShell } from "@/components/vibetales/page-chrome";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Lock, RefreshCw, Check, X, Trash2, EyeOff, Undo2, KeyRound, MessageCircle, Gem, BellRing, Clapperboard, BookOpen, LockOpen, Plus, Pencil } from "lucide-react";

type Submission = {
  id: number;
  title: string;
  author: string;
  authorUsername: string | null;
  whatsapp: string | null;
  category: string | null;
  genre: string | null;
  body: string;
  status: "pending" | "approved" | "rejected" | "premium";
  createdAt: string;
};

const STORAGE_KEY = "vt_owner_password";

const STATUS_STYLES: Record<Submission["status"], { label: string; className: string }> = {
  pending: { label: "Waiting for you", className: "border-amber-500/50 bg-amber-500/10 text-amber-500" },
  approved: { label: "LIVE on Community", className: "border-emerald-500/50 bg-emerald-500/10 text-emerald-500" },
  premium: { label: "On sale — Premium 500 FCFA", className: "border-purple-500/50 bg-purple-500/10 text-purple-400" },
  rejected: { label: "Hidden", className: "border-border bg-muted text-muted-foreground" },
};

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [items, setItems] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(
    async (pw: string) => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch("/api/admin/list", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password: pw }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.status === 401) {
          localStorage.removeItem(STORAGE_KEY);
          setLoggedIn(false);
          setError("Wrong password. Try again.");
          return;
        }
        if (!res.ok || !data.ok) {
          setError(data.error || "Could not load the inbox.");
          return;
        }
        setItems(
          (data.submissions || []).map((s: Record<string, unknown>) => ({
            ...s,
            authorUsername: (s.author_username as string | null) ?? null,
          })),
        );
        setLoggedIn(true);
        localStorage.setItem(STORAGE_KEY, pw);
      } catch {
        setError("No internet connection. Try again.");
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  // Try the saved password on open.
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setPassword(saved);
      load(saved);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function decide(id: number, action: "publish" | "premium" | "reject" | "unpublish" | "delete") {
    if (action === "delete" && !window.confirm("Delete this story forever? This cannot be undone.")) {
      return;
    }
    setBusyId(id);
    try {
      const res = await fetch("/api/admin/decide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, id, action }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        window.alert(data.error || "Action failed.");
        return;
      }
      setItems((prev) =>
        action === "delete"
          ? prev.filter((it) => it.id !== id)
          : prev.map((it) =>
              it.id === id
                ? {
                    ...it,
                    status:
                      action === "publish"
                        ? "approved"
                        : action === "premium"
                          ? "premium"
                          : action === "reject"
                            ? "rejected"
                            : "pending",
                  }
                : it,
            ),
      );
    } catch {
      window.alert("No internet connection. Try again.");
    } finally {
      setBusyId(null);
    }
  }

  const pending = items.filter((it) => it.status === "pending");
  const rest = items.filter((it) => it.status !== "pending");

  return (
    <PageShell backLabel="Back to site">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-rose-600">
            <Lock className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Owner Room</h1>
            <p className="text-sm text-muted-foreground">
              Only you know this page. Reader stories land here for approval.
            </p>
          </div>
        </div>

        {!loggedIn ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              load(password);
            }}
            className="rounded-xl border border-border/60 bg-card p-5"
          >
            <Label htmlFor="pw">Owner password</Label>
            <p className="mt-1 text-xs text-muted-foreground">
              The secret you saved in Vercel as ADMIN_PASSWORD.
            </p>
            <Input
              id="pw"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your secret password"
              className="mt-2"
              autoFocus
            />
            {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
            <Button
              type="submit"
              disabled={!password.trim() || loading}
              className="mt-3 w-full bg-amber-500 font-semibold text-black hover:bg-amber-400"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Open the room"}
            </Button>
            {error.includes("Database") && (
              <p className="mt-3 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
                Tip: create the free database in Vercel (your project → Storage → Create Database →
                Neon), then redeploy from Deployments.
              </p>
            )}
          </form>
        ) : (
          <>
            <BroadcastCard password={password} />

            <DramaCard password={password} />

            <StoriesCard password={password} />

            <GrantCard password={password} />

            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">{pending.length}</span> waiting ·{" "}
                {items.length} total
              </p>
              <Button variant="outline" size="sm" onClick={() => load(password)} disabled={loading}>
                {loading ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="mr-1.5 h-3.5 w-3.5" />}
                Refresh
              </Button>
            </div>

            {error && (
              <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {error}
              </p>
            )}

            {loading && items.length === 0 ? (
              <div className="flex justify-center py-10">
                <Loader2 className="h-6 w-6 animate-spin text-amber-500" />
              </div>
            ) : items.length === 0 ? (
              <div className="rounded-xl border border-border/60 bg-card p-8 text-center">
                <KeyRound className="mx-auto h-8 w-8 text-muted-foreground" />
                <p className="mt-2 text-sm text-muted-foreground">
                  No stories yet. When someone sends one from the Write page, it appears here.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                <StoryList
                  title="Waiting for your decision"
                  items={pending}
                  busyId={busyId}
                  onDecide={decide}
                />
                <StoryList
                  title="Already decided"
                  items={rest}
                  busyId={busyId}
                  onDecide={decide}
                />
              </div>
            )}
          </>
        )}
      </div>
    </PageShell>
  );
}

function StoryList({
  title,
  items,
  busyId,
  onDecide,
}: {
  title: string;
  items: Submission[];
  busyId: number | null;
  onDecide: (id: number, action: "publish" | "premium" | "reject" | "unpublish" | "delete") => void;
}) {
  if (items.length === 0) return null;
  return (
    <section>
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </h2>
      <div className="space-y-4">
        {items.map((it) => {
          const badge = STATUS_STYLES[it.status];
          const busy = busyId === it.id;
          const date = new Date(it.createdAt);
          const dateStr = isNaN(date.getTime())
            ? ""
            : date.toLocaleDateString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
          return (
            <article key={it.id} className="rounded-xl border border-border/60 bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-bold">{it.title}</h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    by <span className="font-medium text-foreground/80">{it.author}</span>
                    {it.authorUsername ? <span className="text-amber-500/90"> @{it.authorUsername}</span> : null}
                    {it.category ? ` · ${it.category}` : ""}
                    {it.genre ? ` · ${it.genre}` : ""}
                    {dateStr ? ` · ${dateStr}` : ""}
                  </p>
                </div>
                <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badge.className}`}>
                  {badge.label}
                </span>
              </div>

              <p className="mt-3 max-h-64 overflow-y-auto whitespace-pre-wrap rounded-lg bg-background/60 p-3 text-sm leading-relaxed">
                {it.body}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {it.status === "pending" && (
                  <>
                    <Button
                      size="sm"
                      disabled={busy}
                      onClick={() => onDecide(it.id, "publish")}
                      className="bg-emerald-600 font-semibold text-white hover:bg-emerald-500"
                    >
                      <Check className="mr-1 h-3.5 w-3.5" /> Publish to Community
                    </Button>
                    <Button
                      size="sm"
                      disabled={busy}
                      onClick={() => onDecide(it.id, "premium")}
                      className="bg-gradient-to-r from-purple-600 to-rose-600 font-semibold text-white hover:from-purple-500 hover:to-rose-500"
                    >
                      <Gem className="mr-1 h-3.5 w-3.5" /> Sell as Premium
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy}
                      onClick={() => onDecide(it.id, "reject")}
                      className="text-muted-foreground"
                    >
                      <EyeOff className="mr-1 h-3.5 w-3.5" /> Reject
                    </Button>
                  </>
                )}
                {it.status === "approved" && (
                  <>
                    <Button size="sm" variant="outline" disabled={busy} onClick={() => onDecide(it.id, "unpublish")}>
                      <Undo2 className="mr-1 h-3.5 w-3.5" /> Take off Community
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy}
                      onClick={() => onDecide(it.id, "premium")}
                      className="border-purple-500/40 text-purple-400 hover:bg-purple-500/10"
                    >
                      <Gem className="mr-1 h-3.5 w-3.5" /> Move to Premium shelf
                    </Button>
                  </>
                )}
                {it.status === "premium" && (
                  <>
                    <Button size="sm" variant="outline" disabled={busy} onClick={() => onDecide(it.id, "unpublish")}>
                      <Undo2 className="mr-1 h-3.5 w-3.5" /> Take off sale
                    </Button>
                    <Button size="sm" variant="outline" disabled={busy} onClick={() => onDecide(it.id, "publish")}>
                      <Check className="mr-1 h-3.5 w-3.5" /> Make it free on Community
                    </Button>
                  </>
                )}
                {it.status === "rejected" && (
                  <>
                    <Button size="sm" variant="outline" disabled={busy} onClick={() => onDecide(it.id, "unpublish")}>
                      <Undo2 className="mr-1 h-3.5 w-3.5" /> Move back to waiting
                    </Button>
                    <Button size="sm" variant="outline" disabled={busy} onClick={() => onDecide(it.id, "publish")}>
                      <Check className="mr-1 h-3.5 w-3.5" /> Publish anyway
                    </Button>
                  </>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={busy}
                  onClick={() => onDecide(it.id, "delete")}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="mr-1 h-3.5 w-3.5" /> Delete
                </Button>
                {it.whatsapp ? (
                  <a
                    href={`https://wa.me/${it.whatsapp.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                      `Hi ${it.author}! VibeTales here — about your story "${it.title}"…`,
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 items-center rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3 text-xs font-medium text-emerald-500 transition-colors hover:bg-emerald-500/20"
                  >
                    <MessageCircle className="mr-1.5 h-3.5 w-3.5" /> WhatsApp {it.author}
                  </a>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

// ============================================================
// Broadcast — send a push notification to every subscribed device
// (readers who tapped "Turn on alerts"). Uses the two VAPID keys
// saved in Vercel environment variables.
// ============================================================
function BroadcastCard({ password }: { password: string }) {
  const [title, setTitle] = useState("VibeTales");
  const [message, setMessage] = useState("");
  const [url, setUrl] = useState("/");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");

  async function send() {
    if (busy || !message.trim()) return;
    setBusy(true);
    setResult("");
    try {
      const res = await fetch("/api/admin/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, title, body: message, url }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setResult(
          data.sent > 0
            ? `Sent to ${data.sent} device${data.sent === 1 ? "" : "s"}${data.dead ? ` · ${data.dead} removed` : ""}.`
            : data.note || "No subscribed devices yet — readers need to tap \"Turn on alerts\" first.",
        );
        setMessage("");
      } else {
        setResult(data.error || "Broadcast failed.");
      }
    } catch {
      setResult("No internet connection. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-xl border border-emerald-500/40 bg-emerald-500/[0.06] p-5">
      <div className="flex items-center gap-2">
        <BellRing className="h-4.5 w-4.5 text-emerald-500" />
        <h2 className="font-bold">Notify your readers</h2>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        Pings everyone who tapped &quot;Turn on alerts&quot;. Great for &quot;New episode is
        live!&quot; moments.
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="nt-title">Title</Label>
          <Input
            id="nt-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="VibeTales"
            maxLength={60}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="nt-url">Open which page?</Label>
          <select
            id="nt-url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="/" className="bg-card">Home</option>
            <option value="/series" className="bg-card">Drama Series (movies)</option>
            <option value="/community" className="bg-card">Community stories</option>
            <option value="/premium-stories" className="bg-card">Premium shelf</option>
            <option value="/write" className="bg-card">Write page</option>
          </select>
        </div>
      </div>
      <div className="mt-3 space-y-1.5">
        <Label htmlFor="nt-body">Message</Label>
        <Input
          id="nt-body"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="New episode of Buea Nights is live — go watch!"
          maxLength={220}
        />
      </div>
      {result && <p className="mt-2 text-xs text-muted-foreground">{result}</p>}
      <Button
        onClick={send}
        disabled={busy || !message.trim()}
        className="mt-3 w-full bg-emerald-600 font-semibold text-white hover:bg-emerald-500"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send notification"}
      </Button>
    </section>
  );
}

type DramaRowUi = {
  id: number;
  title: string;
  description: string;
  video_url: string;
  added_by: string;
  status: "pending" | "live" | "hidden";
};

const DRAMA_STATUS: Record<DramaRowUi["status"], { label: string; className: string }> = {
  pending: { label: "Waiting for you", className: "border-amber-500/50 bg-amber-500/10 text-amber-500" },
  live: { label: "Live on Drama Series", className: "border-emerald-500/50 bg-emerald-500/10 text-emerald-500" },
  hidden: { label: "Off the feed", className: "border-border bg-muted text-muted-foreground" },
};

function DramaCard({ password }: { password: string }) {
  const [rows, setRows] = useState<DramaRowUi[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [note, setNote] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/dramas/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, action: "list" }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setRows(data.dramas || []);
        setLoaded(true);
      }
    } catch {
      // offline — try again on next Refresh
    }
  }, [password]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function addDrama(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setNote("");
    try {
      const res = await fetch("/api/dramas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description: desc,
          videoUrl: link,
          addedBy: "Owner",
          ownerPassword: password,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setNote("Live! Your drama is playing on Drama Series now.");
        setTitle("");
        setDesc("");
        setLink("");
        load();
      } else {
        setNote(data.error || "Could not add the drama.");
      }
    } catch {
      setNote("No internet connection. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function act(id: number, action: "live" | "hide" | "delete") {
    if (action === "delete" && !window.confirm("Delete this drama forever? This cannot be undone.")) return;
    setBusyId(id);
    try {
      const res = await fetch("/api/dramas/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, action, id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        window.alert(data.error || "Action failed.");
        return;
      }
      setRows((prev) => (action === "delete" ? prev.filter((r) => r.id !== id) : prev.map((r) => (r.id === id ? { ...r, status: action === "live" ? "live" : "hidden" } : r))));
    } catch {
      window.alert("No internet connection. Try again.");
    } finally {
      setBusyId(null);
    }
  }

  const pending = rows.filter((r) => r.status === "pending");
  const live = rows.filter((r) => r.status === "live");

  return (
    <section className="rounded-xl border border-sky-500/40 bg-sky-500/[0.06] p-5">
      <div className="flex items-center gap-2">
        <Clapperboard className="h-4.5 w-4.5 text-sky-500" />
        <h2 className="font-bold">Dramas &amp; Movies</h2>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        Add your own dramas to the Series feed instantly. Dramas sent by creators from the Write page
        wait below for your yes.
      </p>

      <form onSubmit={addDrama} className="mt-3 space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="dr-title">Title</Label>
          <Input
            id="dr-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. The Chief's Last Wish — Episode 3"
            maxLength={120}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="dr-link">Video link</Label>
          <Input
            id="dr-link"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="https://youtube.com/watch?v=… or a direct .mp4 link"
            inputMode="url"
            required
          />
          <p className="text-[11px] text-muted-foreground">
            YouTube (unlisted works), Google Drive (share the file as &quot;Anyone with the link&quot;, then paste
            its link here), or any direct .mp4 link. It plays in the swipe feed immediately — no storage used on
            the website.
          </p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="dr-desc">One teasing line</Label>
          <Input
            id="dr-desc"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="The hook that makes them press play"
            maxLength={200}
            required
          />
        </div>
        <Button
          type="submit"
          disabled={busy || title.trim().length < 3 || desc.trim().length < 10 || !/^https?:\/\/.+/i.test(link.trim())}
          className="w-full bg-sky-600 font-semibold text-white hover:bg-sky-500"
        >
          {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Clapperboard className="mr-2 h-4 w-4" />}
          Publish to Drama Series now
        </Button>
        {note && <p className="text-xs text-muted-foreground">{note}</p>}
      </form>

      {loaded && rows.length > 0 && (
        <div className="mt-4 space-y-3">
          {pending.length > 0 && (
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-amber-500">
                Sent by creators — your yes puts them live
              </p>
              <div className="space-y-2">
                {pending.map((r) => (
                  <div key={r.id} className="rounded-lg border border-border/60 bg-card p-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{r.title}</p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          by {r.added_by} · {r.description}
                        </p>
                      </div>
                      <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium ${DRAMA_STATUS[r.status].className}`}>
                        {DRAMA_STATUS[r.status].label}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Button size="sm" disabled={busyId === r.id} onClick={() => act(r.id, "live")} className="h-7 bg-emerald-600 px-2.5 text-xs font-semibold text-white hover:bg-emerald-500">
                        <Check className="mr-1 h-3 w-3" /> Send to Series
                      </Button>
                      <Button size="sm" variant="outline" disabled={busyId === r.id} onClick={() => act(r.id, "hide")} className="h-7 px-2.5 text-xs text-muted-foreground">
                        <EyeOff className="mr-1 h-3 w-3" /> Not now
                      </Button>
                      <a href={r.video_url} target="_blank" rel="noreferrer" className="flex h-7 items-center rounded-md border border-border px-2.5 text-xs text-muted-foreground hover:bg-accent">
                        Watch link
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {live.length > 0 && (
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-emerald-500">
                Playing now ({live.length})
              </p>
              <div className="space-y-2">
                {live.map((r) => (
                  <div key={r.id} className="flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-card px-3 py-2">
                    <p className="min-w-0 truncate text-sm">{r.title}</p>
                    <div className="flex shrink-0 gap-1.5">
                      <Button size="sm" variant="outline" disabled={busyId === r.id} onClick={() => act(r.id, "hide")} className="h-7 px-2 text-xs text-muted-foreground">
                        <Undo2 className="mr-1 h-3 w-3" /> Take off
                      </Button>
                      <Button size="sm" variant="outline" disabled={busyId === r.id} onClick={() => act(r.id, "delete")} className="h-7 px-2 text-xs text-destructive">
                        <Trash2 className="mr-1 h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

// ============================================================
// Stories & Episodes — full control over every story and chapter:
// lock or free any episode, add new episodes to existing stories
// (locked by default), edit or remove episodes you added.
// ============================================================
type EpMeta = { n: number; title: string; minutes: number; hook: string; premium?: boolean };
type ExtraMeta = { id: number; n: number; title: string; minutes: number; hook: string; locked: boolean };
type StoriesState = {
  ready: boolean;
  series: { id: string; title: string; tagline: string; episodes: EpMeta[] }[];
  locks: Record<string, Record<string, boolean>>;
  extras: Record<string, ExtraMeta[]>;
};

function StoriesCard({ password }: { password: string }) {
  const [data, setData] = useState<StoriesState | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [busyEp, setBusyEp] = useState<string>("");

  // add / edit form
  const [mode, setMode] = useState<"add" | "edit">("add");
  const [editId, setEditId] = useState<number | null>(null);
  const [formSeries, setFormSeries] = useState("");
  const [formTitle, setFormTitle] = useState("");
  const [formMinutes, setFormMinutes] = useState("6");
  const [formBody, setFormBody] = useState("");
  const [formLocked, setFormLocked] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/episodes/state", { cache: "no-store" });
      const d = await res.json().catch(() => ({}));
      if (res.ok && d.ok) {
        setData({ ready: d.ready, series: d.series || [], locks: d.locks || {}, extras: d.extras || {} });
        setLoaded(true);
        setError("");
      } else {
        setError(d.error || "Could not load your stories.");
      }
    } catch {
      setError("No internet connection. Try again.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function api(body: Record<string, unknown>) {
    const res = await fetch("/api/episodes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password, ...body }),
    });
    return (await res.json().catch(() => ({}))) as { ok: boolean; error?: string };
  }

  async function toggleLock(seriesId: string, ep: number, currentLocked: boolean) {
    setBusyEp(`${seriesId}:${ep}`);
    setNote("");
    const r = await api({ action: "lock", seriesId, ep, locked: !currentLocked });
    if (!r.ok) window.alert(r.error || "Could not change the lock.");
    await load();
    setBusyEp("");
  }

  async function removeExtra(id: number) {
    if (!window.confirm("Delete this episode forever? This cannot be undone.")) return;
    setBusyEp(`x:${id}`);
    const r = await api({ action: "delete", id });
    if (!r.ok) window.alert(r.error || "Could not delete the episode.");
    await load();
    setBusyEp("");
  }

  function startEdit(sid: string, x: ExtraMeta) {
    setMode("edit");
    setEditId(x.id);
    setFormSeries(sid);
    setFormTitle(x.title);
    setFormMinutes(String(x.minutes));
    setFormLocked(x.locked);
    setFormBody("");
    setNote("Editing an episode you added. Leave the text box empty to keep the current text.");
    setExpanded(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setMode("add");
    setEditId(null);
    setFormTitle("");
    setFormMinutes("6");
    setFormBody("");
    setFormLocked(true);
  }

  async function saveEpisode(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setNote("");
    try {
      let r: { ok: boolean; error?: string };
      if (mode === "add") {
        r = await api({
          action: "add",
          seriesId: formSeries,
          title: formTitle,
          minutes: Number(formMinutes) || 6,
          body: formBody,
          locked: formLocked,
        });
        if (r.ok) {
          setNote("Episode added to the story — readers see it immediately. New episodes are locked by default; flip any episode to Free below or above.");
          resetForm();
        }
      } else {
        r = await api({
          action: "edit",
          id: editId,
          title: formTitle,
          minutes: Number(formMinutes) || 6,
          ...(formBody.trim() ? { body: formBody } : {}),
          locked: formLocked,
        });
        if (r.ok) {
          setNote("Episode updated.");
          resetForm();
        }
      }
      if (!r.ok) setNote(r.error || "Could not save the episode.");
      await load();
    } catch {
      setNote("No internet connection. Try again.");
    } finally {
      setSaving(false);
    }
  }

  const lockedCount = (sid: string) => {
    if (!data) return 0;
    const stat = data.series.find((s) => s.id === sid);
    const statLocked = (stat?.episodes ?? []).filter((e) => data.locks[sid]?.[String(e.n)] ?? e.premium).length;
    const extraLocked = (data.extras[sid] ?? []).filter((x) => data.locks[sid]?.[String(x.n)] ?? x.locked).length;
    return statLocked + extraLocked;
  };

  return (
    <section className="rounded-xl border border-amber-500/40 bg-amber-500/[0.06] p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4.5 w-4.5 text-amber-500" />
          <h2 className="font-bold">Stories &amp; Episodes</h2>
        </div>
        <Button variant="outline" size="sm" onClick={load} className="h-7 px-2 text-xs">
          <RefreshCw className="mr-1 h-3 w-3" /> Refresh
        </Button>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        Every story, every chapter, in your hands: flip any episode between Free and Locked (500 FCFA), and add
        new episodes to an existing story — they stay locked until YOU open them for a reader who paid.
      </p>

      {error && <p className="mt-2 text-xs text-destructive">{error}</p>}

      {/* add / edit an episode */}
      <form onSubmit={saveEpisode} className="mt-4 space-y-3 rounded-lg border border-border/60 bg-card p-4">
        <p className="text-sm font-semibold">
          {mode === "add" ? (
            <span className="flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-amber-500" /> Add an episode to a story
            </span>
          ) : (
            <span className="flex items-center gap-1.5">
              <Pencil className="h-4 w-4 text-amber-500" /> Edit your added episode
            </span>
          )}
        </p>
        {mode === "add" && (
          <div className="space-y-1.5">
            <Label htmlFor="ep-story">Which story?</Label>
            <select
              id="ep-story"
              value={formSeries}
              onChange={(e) => setFormSeries(e.target.value)}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
              required
            >
              <option value="" className="bg-card">Choose a story…</option>
              {(data?.series ?? []).map((s) => (
                <option key={s.id} value={s.id} className="bg-card">
                  {s.title}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-muted-foreground">
              The new episode automatically becomes the next chapter of that story — readers continue exactly
              where they stopped.
            </p>
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-[1fr_100px]">
          <div className="space-y-1.5">
            <Label htmlFor="ep-title">Episode title</Label>
            <Input
              id="ep-title"
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              placeholder="e.g. Episode 6: The Second Envelope"
              maxLength={120}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ep-min">Minutes</Label>
            <Input
              id="ep-min"
              type="number"
              min={1}
              max={60}
              value={formMinutes}
              onChange={(e) => setFormMinutes(e.target.value)}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ep-body">The episode text</Label>
          <Textarea
            id="ep-body"
            value={formBody}
            onChange={(e) => setFormBody(e.target.value)}
            placeholder={mode === "add" ? "Write or paste the full episode here. Leave an empty line between paragraphs." : "Leave empty to keep the current text."}
            className="min-h-40 font-serif"
            required={mode === "add"}
          />
        </div>
        <label className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            checked={formLocked}
            onChange={(e) => setFormLocked(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-amber-500"
          />
          <span>
            Lock this episode — readers pay 500 FCFA for the story
            <span className="block text-[11px] text-muted-foreground">
              Recommended: keep new chapters locked so the story keeps selling. Untick only for a free gift episode.
            </span>
          </span>
        </label>
        <div className="flex gap-2">
          <Button
            type="submit"
            disabled={saving || !formTitle.trim() || (mode === "add" && (!formSeries || formBody.trim().length < 200))}
            className="bg-amber-500 font-semibold text-black hover:bg-amber-400"
          >
            {saving ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Plus className="mr-1.5 h-4 w-4" />}
            {mode === "add" ? "Add episode" : "Save changes"}
          </Button>
          {mode === "edit" && (
            <Button type="button" variant="outline" onClick={resetForm}>
              <X className="mr-1 h-4 w-4" /> Cancel
            </Button>
          )}
        </div>
        {note && <p className="text-xs text-muted-foreground">{note}</p>}
      </form>

      {/* the story shelf */}
      {loaded && data && (
        <div className="mt-4 space-y-2">
          {data.series.map((s) => {
            const isExpanded = expanded === s.id;
            const stat = s.episodes.map((e) => ({
              n: e.n,
              title: e.title,
              minutes: e.minutes,
              hook: e.hook,
              locked: data.locks[s.id]?.[String(e.n)] ?? !!e.premium,
              extra: null as ExtraMeta | null,
            }));
            const extras = (data.extras[s.id] ?? []).map((x) => ({
              n: x.n,
              title: x.title,
              minutes: x.minutes,
              hook: x.hook,
              locked: data.locks[s.id]?.[String(x.n)] ?? x.locked,
              extra: x,
            }));
            const all = [...stat, ...extras].sort((a, b) => a.n - b.n);
            const totalLocked = lockedCount(s.id);
            return (
              <div key={s.id} className="rounded-lg border border-border/60 bg-card">
                <button
                  onClick={() => setExpanded(isExpanded ? null : s.id)}
                  className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{s.title}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {all.length} episodes · {totalLocked} locked · {all.length - totalLocked} free
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-medium text-amber-500">
                    {isExpanded ? "Hide" : "Manage"}
                  </span>
                </button>
                {isExpanded && (
                  <div className="space-y-1.5 border-t border-border/60 px-3 py-3">
                    {all.map((e) => {
                      const key = `${s.id}:${e.n}`;
                      const busy = busyEp === key || (e.extra ? busyEp === `x:${e.extra.id}` : false);
                      return (
                        <div key={key} className="flex items-center justify-between gap-2 rounded-md border border-border/50 bg-background/40 px-3 py-2">
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium">
                              Ep {e.n} — {e.title}
                              {e.extra && <span className="ml-1.5 rounded bg-amber-500/15 px-1 py-0.5 text-[9px] font-bold uppercase text-amber-500">Yours</span>}
                            </p>
                            <p className="truncate text-[10px] text-muted-foreground">{e.minutes} min · {e.hook}</p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${e.locked ? "border-amber-500/50 bg-amber-500/10 text-amber-500" : "border-emerald-500/50 bg-emerald-500/10 text-emerald-500"}`}>
                              {e.locked ? "Locked · 500" : "Free"}
                            </span>
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={busy}
                              onClick={() => (e.extra ? startEdit(s.id, e.extra) : undefined)}
                              className={`h-7 px-2 text-xs ${e.extra ? "" : "hidden"}`}
                            >
                              <Pencil className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={busy || !e.extra}
                              onClick={() => e.extra && removeExtra(e.extra.id)}
                              className={`h-7 px-2 text-xs text-destructive ${e.extra ? "" : "hidden"}`}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              disabled={busy}
                              onClick={() => toggleLock(s.id, e.n, e.locked)}
                              className={`h-7 px-2 text-[11px] font-semibold ${e.locked ? "bg-emerald-600 text-white hover:bg-emerald-500" : "bg-amber-500 text-black hover:bg-amber-400"}`}
                            >
                              {e.locked ? (
                                <>
                                  <LockOpen className="mr-1 h-3 w-3" /> Free
                                </>
                              ) : (
                                <>
                                  <Lock className="mr-1 h-3 w-3" /> Lock
                                </>
                              )}
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

// ============================================================
// Unlock for a reader — "this lock opens for THIS reader".
// After a reader sends their MoMo payment on WhatsApp, pick their
// @name from the dropdown (the app remembers who reads which
// story) or type it. The unlock is saved on their ACCOUNT: every
// locked episode of that story opens for them on every phone
// they sign in from, and they continue exactly where they
// stopped reading.
// ============================================================
type GrantRow = { id: number; username: string; series_id: string; note: string | null; created_at: string };
type SuggestedReader = {
  username: string;
  lastEp: number | null;
  lastAt: string | null;
  unlocked: boolean;
  commenter: boolean;
};

function GrantCard({ password }: { password: string }) {
  const [grants, setGrants] = useState<GrantRow[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [username, setUsername] = useState("");
  const [seriesId, setSeriesId] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");
  const [titles, setTitles] = useState<Record<string, string>>({});
  const [storyOptions, setStoryOptions] = useState<{ id: string; label: string }[]>([]);
  const [readers, setReaders] = useState<SuggestedReader[]>([]);
  const [readersLoaded, setReadersLoaded] = useState(false);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const blurTimer = useRef<number | null>(null);

  const load = useCallback(async () => {
    try {
      const [gRes, sRes, aRes] = await Promise.all([
        fetch("/api/unlocks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password, action: "list" }),
        }),
        fetch("/api/episodes/state", { cache: "no-store" }),
        fetch("/api/admin/list", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password }),
        }),
      ]);
      const g = await gRes.json().catch(() => ({}));
      const s = await sRes.json().catch(() => ({}));
      const a = await aRes.json().catch(() => ({}));
      if (gRes.ok && g.ok) {
        setGrants(g.grants || []);
        setLoaded(true);
      }
      const opts: { id: string; label: string }[] = [{ id: "*", label: "EVERYTHING (all stories)" }];
      const map: Record<string, string> = {};
      if (sRes.ok && s.ok) {
        for (const item of s.series ?? []) {
          map[item.id] = item.title;
          opts.push({ id: item.id, label: item.title });
        }
      }
      if (aRes.ok && a.ok) {
        for (const p of (a.submissions ?? []) as { id: number; title: string; status: string }[]) {
          if (p.status === "premium") {
            const sid = `story:${p.id}`;
            map[sid] = p.title;
            opts.push({ id: sid, label: `${p.title} · Premium shelf` });
          }
        }
      }
      setTitles(map);
      setStoryOptions(opts);
    } catch {
      // offline — retry on next Refresh
    }
  }, [password]);

  useEffect(() => {
    load();
  }, [load]);

  // Whenever a story is picked, load the readers of THAT story.
  useEffect(() => {
    if (!seriesId || seriesId === "*") {
      setReaders([]);
      setReadersLoaded(false);
      return;
    }
    let alive = true;
    (async () => {
      try {
        const res = await fetch("/api/admin/readers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password, seriesId }),
        });
        const d = await res.json().catch(() => ({}));
        if (alive && res.ok && d.ok) {
          setReaders(d.readers ?? []);
          setReadersLoaded(true);
        }
      } catch {
        // offline — the owner can still type the name by hand
      }
    })();
    return () => {
      alive = false;
    };
  }, [seriesId, password]);

  function title(sid: string): string {
    if (titles[sid]) return titles[sid];
    if (sid.startsWith("story:")) return `Premium shelf story #${sid.slice(6)}`;
    return sid;
  }

  async function grant() {
    if (busy || !username.trim() || !seriesId) return;
    setBusy(true);
    setResult("");
    try {
      const res = await fetch("/api/unlocks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          password,
          action: "grant",
          username: username.trim().replace(/^@+/, ""),
          seriesId,
          note: note.trim() || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setResult(`Done! @${data.username} can now read ${title(data.seriesId)} on all their devices. Tell them to close the story and open it again.`);
        setUsername("");
        setNote("");
        load();
      } else {
        setResult(data.error || "Could not save the unlock.");
      }
    } catch {
      setResult("No internet connection. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function revoke(username: string, sid: string) {
    if (!window.confirm(`Take the unlock of "${title(sid)}" away from @${username}?`)) return;
    try {
      const res = await fetch("/api/unlocks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, action: "revoke", username, seriesId: sid }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) window.alert(data.error || "Could not revoke.");
      load();
    } catch {
      window.alert("No internet connection. Try again.");
    }
  }

  const typed = username.trim().replace(/^@+/, "").toLowerCase();
  const matches = readers
    .filter((r) => !typed || r.username.includes(typed))
    .slice(0, 8);
  const pickerLive = !!seriesId && seriesId !== "*";

  return (
    <section className="rounded-xl border border-purple-500/40 bg-purple-500/[0.06] p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Gem className="h-4.5 w-4.5 text-purple-400" />
          <h2 className="font-bold">Unlock for a reader</h2>
        </div>
        <Button variant="outline" size="sm" onClick={load} className="h-7 px-2 text-xs">
          <RefreshCw className="mr-1 h-3 w-3" /> Refresh
        </Button>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        A reader paid on MoMo and sent proof on WhatsApp? Pick the story — then their name appears in a
        dropdown of everyone reading it. Tap the name and the lock opens for that reader only.
      </p>

      <div className="mt-3 space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="gr-story">Unlock which story?</Label>
            <select
              id="gr-story"
              value={seriesId}
              onChange={(e) => {
                setSeriesId(e.target.value);
                setUsername("");
                setSuggestOpen(false);
              }}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="" className="bg-card">Choose…</option>
              {storyOptions.map((o) => (
                <option key={o.id} value={o.id} className="bg-card">
                  {o.label}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-muted-foreground">
              Every story on the app + everything you sell on the Premium shelf.
            </p>
          </div>
          <div className="relative space-y-1.5">
            <Label htmlFor="gr-name">Reader @name</Label>
            <Input
              id="gr-name"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setSuggestOpen(true);
              }}
              onFocus={() => {
                if (blurTimer.current) {
                  window.clearTimeout(blurTimer.current);
                  blurTimer.current = null;
                }
                setSuggestOpen(true);
              }}
              onBlur={() => {
                blurTimer.current = window.setTimeout(() => setSuggestOpen(false), 150);
              }}
              placeholder={pickerLive ? "Type @ or tap a reader below" : "Select a story first"}
              autoCapitalize="none"
              autoComplete="off"
            />
            {pickerLive && suggestOpen && matches.length > 0 && (
              <div className="absolute inset-x-0 top-full z-20 mt-1 max-h-60 overflow-y-auto rounded-lg border border-border bg-popover shadow-xl">
                <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Readers of {title(seriesId)}
                </p>
                {matches.map((r) => (
                  <button
                    key={r.username}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault(); // keep the input focused
                      setUsername(r.username);
                      setSuggestOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 px-3 py-2 text-left transition-colors hover:bg-accent"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-purple-500/15 text-xs font-bold text-purple-400">
                      {r.username.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">@{r.username}</span>
                      <span className="block text-[10px] text-muted-foreground">
                        {r.unlocked
                          ? "Already unlocked"
                          : [
                              r.lastEp ? `Reading Ep ${r.lastEp}` : null,
                              r.commenter ? "commented" : null,
                            ]
                              .filter(Boolean)
                              .join(" · ") || "Signed-in reader"}
                      </span>
                    </span>
                    {r.unlocked && <Check className="h-3.5 w-3.5 shrink-0 text-emerald-500" />}
                  </button>
                ))}
              </div>
            )}
            {pickerLive && suggestOpen && readersLoaded && readers.length === 0 && (
              <p className="text-[11px] text-muted-foreground">
                No signed-in readers of this story yet — type the @name from their WhatsApp message.
              </p>
            )}
            {!pickerLive && (
              <p className="text-[11px] text-muted-foreground">
                The dropdown fills with the signed-in readers of the story you pick.
              </p>
            )}
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="gr-note">Note (optional)</Label>
          <Input
            id="gr-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. MoMo MP260915.1423.A12345 — paid 500"
            maxLength={200}
          />
        </div>
        <Button
          onClick={grant}
          disabled={busy || !username.trim() || !seriesId}
          className="w-full bg-purple-600 font-semibold text-white hover:bg-purple-500"
        >
          {busy ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <KeyRound className="mr-1.5 h-4 w-4" />}
          Open the lock for this reader
        </Button>
        {result && <p className="text-xs text-muted-foreground">{result}</p>}
      </div>

      {loaded && grants.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-purple-400">
            Open locks ({grants.length})
          </p>
          <div className="space-y-2">
            {grants.map((g) => (
              <div key={g.id} className="flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-card px-3 py-2">
                <div className="min-w-0">
                  <p className="truncate text-sm">
                    <span className="font-semibold text-purple-400">@{g.username}</span> · {title(g.series_id)}
                  </p>
                  <p className="truncate text-[10px] text-muted-foreground">
                    {g.note ? `${g.note} · ` : ""}
                    {new Date(g.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={() => revoke(g.username, g.series_id)} className="h-7 shrink-0 px-2 text-xs text-destructive">
                  <Undo2 className="mr-1 h-3 w-3" /> Revoke
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
      {loaded && grants.length === 0 && (
        <p className="mt-3 text-[11px] text-muted-foreground">
          No unlocks yet. Pick a story, tap a reader from the dropdown, and it appears here.
        </p>
      )}
    </section>
  );
}

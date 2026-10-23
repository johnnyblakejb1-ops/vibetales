"use client";

import { useCallback, useEffect, useState } from "react";
import { PageShell } from "@/components/vibetales/page-chrome";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Lock, RefreshCw, Check, X, Trash2, EyeOff, Undo2, KeyRound, MessageCircle, Gem, BellRing, Clapperboard } from "lucide-react";

type Submission = {
  id: number;
  title: string;
  author: string;
  authorUsername: string | null;
  whatsapp: string | null;
  category: string | null;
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
            YouTube (unlisted works) or any direct video link. It plays in the swipe feed immediately.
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

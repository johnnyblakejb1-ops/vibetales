"use client";

// ============================================================
// Dramas & Movies — add your own videos to the Series feed
// instantly, and approve / hide / delete creator submissions.
// ============================================================
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Check, Clapperboard, EyeOff, Loader2, Trash2, Undo2 } from "lucide-react";
import { Panel, FieldLabel } from "./panel";
import { DRAMA_STATUS, type DramaRowUi } from "./shared";

export function DramasCard({ password }: { password: string }) {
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
    <Panel
      icon={<Clapperboard className="h-4.5 w-4.5" />}
      tone="violet"
      title="Dramas & Movies"
      sub="Add your own dramas to the Series feed instantly. Dramas sent by creators from the Write page wait below for your yes."
    >
      <form onSubmit={addDrama} className="mt-4 space-y-3 rounded-xl border border-white/[0.07] bg-white/[0.03] p-4">
        <div className="space-y-1.5">
          <FieldLabel htmlFor="dr-title">Title</FieldLabel>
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
          <FieldLabel htmlFor="dr-link">Video link</FieldLabel>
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
          <FieldLabel htmlFor="dr-desc">One teasing line</FieldLabel>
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
          className="btn-neon w-full rounded-xl font-bold"
        >
          {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Clapperboard className="mr-2 h-4 w-4" />}
          Publish to Drama Series now
        </Button>
        {note && <p className="text-xs text-violet-300/90">{note}</p>}
      </form>

      {loaded && rows.length > 0 && (
        <div className="mt-4 space-y-3">
          {pending.length > 0 && (
            <div>
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-violet-300">
                Sent by creators — your yes puts them live
              </p>
              <div className="space-y-2">
                {pending.map((r) => (
                  <div key={r.id} className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-3">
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
                      <Button size="sm" disabled={busyId === r.id} onClick={() => act(r.id, "live")} className="h-7 rounded-lg bg-emerald-600 px-2.5 text-xs font-semibold text-white hover:bg-emerald-500">
                        <Check className="mr-1 h-3 w-3" /> Send to Series
                      </Button>
                      <Button size="sm" variant="outline" disabled={busyId === r.id} onClick={() => act(r.id, "hide")} className="h-7 rounded-lg px-2.5 text-xs text-muted-foreground">
                        <EyeOff className="mr-1 h-3 w-3" /> Not now
                      </Button>
                      <a href={r.video_url} target="_blank" rel="noreferrer" className="flex h-7 items-center rounded-lg border border-border px-2.5 text-xs text-muted-foreground hover:bg-accent">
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
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-400">
                Playing now ({live.length})
              </p>
              <div className="space-y-2">
                {live.map((r) => (
                  <div key={r.id} className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2">
                    <p className="min-w-0 truncate text-sm">{r.title}</p>
                    <div className="flex shrink-0 gap-1.5">
                      <Button size="sm" variant="outline" disabled={busyId === r.id} onClick={() => act(r.id, "hide")} className="h-7 rounded-lg px-2 text-xs text-muted-foreground">
                        <Undo2 className="mr-1 h-3 w-3" /> Take off
                      </Button>
                      <Button size="sm" variant="outline" disabled={busyId === r.id} onClick={() => act(r.id, "delete")} className="h-7 rounded-lg px-2 text-xs text-destructive">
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
    </Panel>
  );
}

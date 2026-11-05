"use client";

// ============================================================
// Stories & Episodes — full control over every story and chapter:
// lock or free any episode, add new episodes to existing stories
// (locked by default), edit or remove episodes you added.
// ============================================================
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  BookOpen, Loader2, Lock, LockOpen, Pencil, Plus, RefreshCw, Trash2, X,
} from "lucide-react";
import { Panel, FieldLabel } from "./panel";
import type { ExtraMeta, StoriesState } from "./shared";

export function EpisodesCard({ password }: { password: string }) {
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
    <Panel
      icon={<BookOpen className="h-4.5 w-4.5" />}
      tone="fuchsia"
      title="Stories & Episodes"
      sub="Every story, every chapter, in your hands: flip any episode between Free and Locked (500 FCFA), and add new episodes to an existing story."
      action={
        <Button variant="outline" size="sm" onClick={load} className="h-7 rounded-lg px-2 text-xs">
          <RefreshCw className="mr-1 h-3 w-3" /> Refresh
        </Button>
      }
    >
      {error && <p className="mt-2 text-xs text-destructive">{error}</p>}

      {/* add / edit an episode */}
      <form onSubmit={saveEpisode} className="mt-4 space-y-3 rounded-xl border border-white/[0.07] bg-white/[0.03] p-4">
        <p className="text-sm font-bold">
          {mode === "add" ? (
            <span className="flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-fuchsia-400" /> Add an episode to a story
            </span>
          ) : (
            <span className="flex items-center gap-1.5">
              <Pencil className="h-4 w-4 text-fuchsia-400" /> Edit your added episode
            </span>
          )}
        </p>
        {mode === "add" && (
          <div className="space-y-1.5">
            <FieldLabel htmlFor="ep-story">Which story?</FieldLabel>
            <select
              id="ep-story"
              value={formSeries}
              onChange={(e) => setFormSeries(e.target.value)}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
              required
            >
              <option value="" className="bg-popover">Choose a story…</option>
              {(data?.series ?? []).map((s) => (
                <option key={s.id} value={s.id} className="bg-popover">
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
            <FieldLabel htmlFor="ep-title">Episode title</FieldLabel>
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
            <FieldLabel htmlFor="ep-min">Minutes</FieldLabel>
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
          <FieldLabel htmlFor="ep-body">The episode text</FieldLabel>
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
            className="mt-0.5 h-4 w-4 accent-fuchsia-500"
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
            className="btn-neon rounded-xl font-bold"
          >
            {saving ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <Plus className="mr-1.5 h-4 w-4" />}
            {mode === "add" ? "Add episode" : "Save changes"}
          </Button>
          {mode === "edit" && (
            <Button type="button" variant="outline" onClick={resetForm} className="rounded-xl">
              <X className="mr-1 h-4 w-4" /> Cancel
            </Button>
          )}
        </div>
        {note && <p className="text-xs text-fuchsia-300/90">{note}</p>}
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
              <div key={s.id} className="overflow-hidden rounded-xl border border-white/[0.07] bg-white/[0.03]">
                <button
                  onClick={() => setExpanded(isExpanded ? null : s.id)}
                  className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left transition-colors hover:bg-white/[0.03]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{s.title}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {all.length} episodes · {totalLocked} locked · {all.length - totalLocked} free
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-fuchsia-300">
                    {isExpanded ? "Hide" : "Manage"}
                  </span>
                </button>
                {isExpanded && (
                  <div className="space-y-1.5 border-t border-white/[0.07] px-3 py-3">
                    {all.map((e) => {
                      const key = `${s.id}:${e.n}`;
                      const busy = busyEp === key || (e.extra ? busyEp === `x:${e.extra.id}` : false);
                      return (
                        <div key={key} className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-background/40 px-3 py-2">
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium">
                              Ep {e.n} — {e.title}
                              {e.extra && <span className="ml-1.5 rounded bg-fuchsia-500/15 px-1 py-0.5 text-[9px] font-bold uppercase text-fuchsia-300">Yours</span>}
                            </p>
                            <p className="truncate text-[10px] text-muted-foreground">{e.minutes} min · {e.hook}</p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${e.locked ? "border-amber-500/50 bg-amber-500/10 text-amber-300" : "border-emerald-500/50 bg-emerald-500/10 text-emerald-400"}`}>
                              {e.locked ? "Locked · 500" : "Free"}
                            </span>
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={busy}
                              onClick={() => (e.extra ? startEdit(s.id, e.extra) : undefined)}
                              className={`h-7 rounded-lg px-2 text-xs ${e.extra ? "" : "hidden"}`}
                            >
                              <Pencil className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={busy || !e.extra}
                              onClick={() => e.extra && removeExtra(e.extra.id)}
                              className={`h-7 rounded-lg px-2 text-xs text-destructive ${e.extra ? "" : "hidden"}`}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              disabled={busy}
                              onClick={() => toggleLock(s.id, e.n, e.locked)}
                              className={`h-7 rounded-lg px-2 text-[11px] font-bold ${e.locked ? "bg-emerald-600 text-white hover:bg-emerald-500" : "bg-amber-500 text-black hover:bg-amber-400"}`}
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
    </Panel>
  );
}

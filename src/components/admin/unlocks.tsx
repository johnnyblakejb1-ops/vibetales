"use client";

// ============================================================
// Unlock for a reader — "this lock opens for THIS reader".
// After a reader sends their MoMo payment on WhatsApp, pick their
// @name from the dropdown (the app remembers who reads which
// story) or type it. The unlock is saved on their ACCOUNT.
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Check, Gem, KeyRound, Loader2, RefreshCw, Undo2 } from "lucide-react";
import { Panel, FieldLabel } from "./panel";
import type { GrantRow, SuggestedReader } from "./shared";

export function UnlocksCard({ password }: { password: string }) {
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
    <Panel
      icon={<Gem className="h-4.5 w-4.5" />}
      tone="gold"
      title="Unlock for a reader"
      sub="A reader paid on MoMo and sent proof on WhatsApp? Pick the story — then their name appears in a dropdown of everyone reading it. Tap the name and the lock opens for that reader only."
      action={
        <Button variant="outline" size="sm" onClick={load} className="h-7 rounded-lg px-2 text-xs">
          <RefreshCw className="mr-1 h-3 w-3" /> Refresh
        </Button>
      }
    >
      <div className="mt-4 space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <FieldLabel htmlFor="gr-story">Unlock which story?</FieldLabel>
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
              <option value="" className="bg-popover">Choose…</option>
              {storyOptions.map((o) => (
                <option key={o.id} value={o.id} className="bg-popover">
                  {o.label}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-muted-foreground">
              Every story on the app + everything you sell on the Premium shelf.
            </p>
          </div>
          <div className="relative space-y-1.5">
            <FieldLabel htmlFor="gr-name">Reader @name</FieldLabel>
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
              <div className="absolute inset-x-0 top-full z-20 mt-1 max-h-60 overflow-y-auto rounded-xl border border-border bg-popover shadow-xl">
                <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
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
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-xs font-bold text-amber-300">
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
          <FieldLabel htmlFor="gr-note">Note (optional)</FieldLabel>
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
          className="btn-gold w-full rounded-xl font-bold"
        >
          {busy ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <KeyRound className="mr-1.5 h-4 w-4" />}
          Open the lock for this reader
        </Button>
        {result && <p className="text-xs text-amber-300/90">{result}</p>}
      </div>

      {loaded && grants.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-amber-300">
            Open locks ({grants.length})
          </p>
          <div className="space-y-2">
            {grants.map((g) => (
              <div key={g.id} className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2">
                <div className="min-w-0">
                  <p className="truncate text-sm">
                    <span className="font-bold text-amber-300">@{g.username}</span> · {title(g.series_id)}
                  </p>
                  <p className="truncate text-[10px] text-muted-foreground">
                    {g.note ? `${g.note} · ` : ""}
                    {new Date(g.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={() => revoke(g.username, g.series_id)} className="h-7 shrink-0 rounded-lg px-2 text-xs text-destructive">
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
    </Panel>
  );
}

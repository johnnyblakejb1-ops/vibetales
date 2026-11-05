"use client";

// ============================================================
// /admin — the Owner Room. A slim login gate in front of the
// tabbed OwnerConsole (Overview · Inbox · Episodes · Dramas ·
// Unlocks · Broadcast). Only you know this page.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { PageShell } from "@/components/vibetales/page-chrome";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, LockKeyhole } from "lucide-react";
import { OwnerConsole } from "@/components/admin/console";
import { STORAGE_KEY, type DecideAction, type Submission } from "@/components/admin/shared";

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [items, setItems] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const load = async (pw: string) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pw }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setItems(data.submissions || []);
        setLoggedIn(true);
        setPassword(pw);
        try {
          localStorage.setItem(STORAGE_KEY, pw);
        } catch {
          // private mode — the room just won't remember you
        }
      } else {
        setError(data.error || "Wrong password. Try again.");
      }
    } catch {
      setError("No internet connection. Try again.");
    } finally {
      setLoading(false);
    }
  };

  // Try the saved password on open.
  const tried = useRef(false);
  useEffect(() => {
    if (tried.current) return;
    tried.current = true;
    let saved = "";
    try {
      saved = localStorage.getItem(STORAGE_KEY) || "";
    } catch {
      saved = "";
    }
    if (saved) load(saved);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function decide(id: number, action: DecideAction) {
    setBusyId(id);
    try {
      const res = await fetch("/api/admin/decide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, id, action }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setItems((prev) =>
          action === "delete"
            ? prev.filter((it) => it.id !== id)
            : prev.map((it) => (it.id === id ? { ...it, status: data.status } : it)),
        );
      } else {
        setError(data.error || "That action failed. Try again.");
      }
    } catch {
      setError("No internet connection. Try again.");
    } finally {
      setBusyId(null);
    }
  }

  function lockRoom() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setLoggedIn(false);
    setPassword("");
    setItems([]);
  }

  return (
    <PageShell backLabel="Back to site">
      <div className="space-y-6">
        <div className="neon-frame relative overflow-hidden rounded-3xl p-6 sm:p-7">
          <div className="grid-overlay pointer-events-none absolute inset-0 opacity-60" />
          <div className="relative flex items-center gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 via-fuchsia-600 to-cyan-500 shadow-[0_0_26px_-6px_oklch(0.67_0.26_315/0.9)]">
              <LockKeyhole className="h-5.5 w-5.5 text-white" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight">
                Owner <span className="grad-text">Room</span>
              </h1>
              <p className="text-sm text-muted-foreground">
                Your mission control — submissions, episodes, dramas, unlocks and broadcasts.
              </p>
            </div>
          </div>
        </div>

        {!loggedIn ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              load(password);
            }}
            className="glass mx-auto max-w-md rounded-2xl p-6"
          >
            <Label htmlFor="pw" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Owner password
            </Label>
            <p className="mt-1 text-xs text-muted-foreground">
              The secret you saved in Vercel as ADMIN_PASSWORD.
            </p>
            <Input
              id="pw"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your secret password"
              className="mt-3"
              autoFocus
            />
            {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
            <Button
              type="submit"
              disabled={!password.trim() || loading}
              className="btn-neon mt-4 w-full rounded-xl font-bold"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Enter the room"}
            </Button>
            {error.includes("Database") && (
              <p className="mt-3 rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2 text-xs text-muted-foreground">
                Tip: create the free database in Vercel (your project → Storage → Create Database →
                Neon), then redeploy from Deployments.
              </p>
            )}
          </form>
        ) : (
          <OwnerConsole
            password={password}
            items={items}
            loading={loading}
            busyId={busyId}
            error={error}
            onDecide={decide}
            onRefresh={() => load(password)}
            onLock={lockRoom}
          />
        )}
      </div>
    </PageShell>
  );
}

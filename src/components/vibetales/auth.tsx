"use client";

// ============================================================
// VibeTales accounts — one dialog for joining and logging in.
// A profile is just an @name + password (no email needed).
// Used for commenting, reactions, following writers and, later,
// attaching your name to story submissions.
// ============================================================
import { useEffect, useState } from "react";
import { useVibe } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2, LogIn, LogOut, UserRoundPlus } from "lucide-react";
import { VibeMark } from "./mark";
import { useToast } from "@/hooks/use-toast";

/** Tidies the name while typing: spaces become _, odd symbols fall away. */
function tidyName(v: string): string {
  return v
    .toLowerCase()
    .replace(/[\s\-.]+/g, "_")
    .replace(/[^a-z0-9_]/g, "")
    .replace(/_{2,}/g, "_");
}

export function AuthDialog() {
  const authOpen = useVibe((s) => s.authOpen);
  const setAuthOpen = useVibe((s) => s.setAuthOpen);
  const setProfile = useVibe((s) => s.setProfile);

  const [mode, setMode] = useState<"join" | "login">("join");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    if (authOpen) {
      setError("");
      setMode("join");
    }
  }, [authOpen]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: mode, username, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setProfile({ username: data.username, token: data.token });
        setAuthOpen(false);
        setUsername("");
        setPassword("");
        toast({
          title: mode === "join" ? `Welcome, @${data.username}!` : `Welcome back, @${data.username}!`,
          description: "You can now like, comment and follow writers.",
        });
      } else {
        setError(data.error || "Something went wrong. Try again.");
      }
    } catch {
      setError("No internet connection. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={authOpen} onOpenChange={setAuthOpen}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2.5">
            <VibeMark size={30} orbit={false} />
            {mode === "join" ? "Join VibeTales" : "Welcome back"}
          </DialogTitle>
          <DialogDescription>
            {mode === "join"
              ? "Pick a name and a password — that's the whole form. Like, comment, reply and follow your writers."
              : "Log in with the name and password you picked."}
          </DialogDescription>
        </DialogHeader>

        <div className="flex gap-1 rounded-lg bg-muted p-1">
          {(["join", "login"] as const).map((m) => (
            <button
              key={m}
              onClick={() => {
                setMode(m);
                setError("");
              }}
              className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                mode === m ? "bg-background text-foreground shadow-xs" : "text-muted-foreground"
              }`}
            >
              {m === "join" ? "New here" : "I have an account"}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="vt-username">Your name</Label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">@</span>
              <Input
                id="vt-username"
                value={username}
                onChange={(e) => setUsername(tidyName(e.target.value))}
                placeholder="drama_queen237"
                autoComplete="username"
                required
              />
            </div>
            <p className="text-[11px] text-muted-foreground">We tidy it for you — spaces become _. 3–20 letters or numbers.</p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="vt-password">Password</Label>
            <Input
              id="vt-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 4 characters"
              autoComplete={mode === "join" ? "new-password" : "current-password"}
              required
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <Button
            type="submit"
            disabled={busy || !username.trim() || password.length < 4}
            className="btn-neon h-11 w-full rounded-xl font-display font-bold tracking-wide"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : mode === "join" ? (
              <>
                <UserRoundPlus className="mr-2 h-4 w-4" /> Create my account
              </>
            ) : (
              <>
                <LogIn className="mr-2 h-4 w-4" /> Log in
              </>
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Compact header button — shows Join or the logged-in name + logout. */
export function AuthButton() {
  const profile = useVibe((s) => s.profile);
  const setProfile = useVibe((s) => s.setProfile);
  const setAuthOpen = useVibe((s) => s.setAuthOpen);
  const { toast } = useToast();

  if (!profile) {
    return (
      <button
        onClick={() => setAuthOpen(true)}
        className="flex h-9 items-center gap-1.5 rounded-full border border-border/60 px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
      >
        <UserRoundPlus className="h-4 w-4" />
        <span className="hidden sm:inline">Join</span>
      </button>
    );
  }

  return (
    <div className="flex items-center gap-1.5">
      <span
        className="flex h-9 items-center rounded-full bg-violet-500/15 px-3 text-sm font-semibold text-violet-300"
        title="You are signed in"
      >
        <UserRoundPlus className="mr-1.5 h-4 w-4" />
        <span className="max-w-24 truncate">@{profile.username}</span>
      </span>
      <button
        onClick={() => {
          setProfile(null);
          toast({ title: "Logged out", description: "Come back anytime — your name will be waiting." });
        }}
        className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        aria-label="Log out"
      >
        <LogOut className="h-4 w-4" />
      </button>
    </div>
  );
}

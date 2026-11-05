"use client";

// ============================================================
// /admin — the Owner Room, v2.
// A slim login gate in front of the OwnerConsole. ALL admin
// state lives in useOwnerRoom() — this file only decides
// whether you see the gate or the room.
// ============================================================
import { PageShell } from "@/components/vibetales/page-chrome";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, LockKeyhole } from "lucide-react";
import { OwnerConsole } from "@/components/admin/console";
import { useOwnerRoom } from "@/components/admin/use-owner";

export default function AdminPage() {
  const room = useOwnerRoom();

  return (
    <PageShell backLabel="Back to site">
      <div className="space-y-6">
        <div className="holo-frame relative overflow-hidden rounded-3xl p-6 sm:p-7">
          <div className="grid-overlay pointer-events-none absolute inset-0 opacity-60" />
          <div className="relative flex items-center gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 via-fuchsia-600 to-cyan-500 shadow-[0_0_26px_-6px_oklch(0.67_0.26_315/0.9)]">
              <LockKeyhole className="h-5.5 w-5.5 text-white" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-extrabold tracking-tight">
                Owner <span className="grad-text">Room</span>
              </h1>
              <p className="text-sm text-muted-foreground">
                Your mission control — submissions, episodes, dramas, unlocks and broadcasts.
              </p>
            </div>
          </div>
        </div>

        {!room.loggedIn ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void room.load(room.password);
            }}
            className="glass glass-top mx-auto max-w-md rounded-2xl p-6"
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
              value={room.password}
              onChange={(e) => room.setPassword(e.target.value)}
              placeholder="Your secret password"
              className="mt-3"
              autoFocus
            />
            {room.error && <p className="mt-2 text-sm text-destructive">{room.error}</p>}
            <Button
              type="submit"
              disabled={!room.password.trim() || room.loading}
              className="btn-neon mt-4 w-full rounded-xl font-bold"
            >
              {room.loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Enter the room"}
            </Button>
            {room.error.includes("Database") && (
              <p className="mt-3 rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2 text-xs text-muted-foreground">
                Tip: create the free database in Vercel (your project → Storage → Create Database →
                Neon), then redeploy from Deployments.
              </p>
            )}
          </form>
        ) : (
          <OwnerConsole room={room} />
        )}
      </div>
    </PageShell>
  );
}

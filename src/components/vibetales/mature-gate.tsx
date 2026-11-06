"use client";

// ============================================================
// The 18+ gate for Mature stories — AURORA edition.
// A reader confirms their age ONCE on this device; after that,
// mature stories open normally. Until then, mature covers are
// blurred in lists and this full-screen check blocks the reader.
// ============================================================
import { ShieldAlert, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useVibe } from "@/lib/store";
import { cn } from "@/lib/utils";

/** Small red badge shown on mature cards, chips and shelves. */
export function MatureBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-red-500/50 bg-red-600/15 px-1.5 py-0.5 text-[10px] font-bold text-red-400",
        className,
      )}
    >
      <ShieldAlert className="h-3 w-3" /> 18+
    </span>
  );
}

/**
 * Full-screen age confirmation. Render it whenever the reader
 * opens mature content without having confirmed yet — it covers
 * the screen until they choose. Confirming stores a single
 * `matureOk` flag on the device (no account needed).
 */
export function MatureGate({ onDecline }: { onDecline: () => void }) {
  const setMatureOk = useVibe((s) => s.setMatureOk);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center px-4">
      {/* deep-space backdrop with a red aurora bloom */}
      <div className="absolute inset-0 bg-background/90 backdrop-blur-md" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,oklch(0.62_0.24_25/0.3),transparent_65%)] blur-3xl" />
      <div className="scanlines pointer-events-none absolute inset-0 opacity-25" />

      <div className="glass-strong relative w-full max-w-sm overflow-hidden rounded-3xl border border-red-500/40 shadow-[0_0_60px_-18px_oklch(0.63_0.24_25/0.85)] animate-in fade-in zoom-in-95 duration-300">
        <div className="scan-beam" />
        <div className="relative p-6 text-center sm:p-7">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-red-400/40 bg-gradient-to-br from-red-600/40 to-rose-900/60 backdrop-blur">
            <ShieldAlert className="h-8 w-8 text-red-300" />
          </span>
          <p className="mt-4 font-mono text-[10px] font-bold uppercase tracking-[0.34em] text-red-300/90">
            Mature content · locked shelf
          </p>
          <p className="mt-2 font-display text-3xl font-extrabold tracking-tight">
            Strictly <span className="grad-text-gold">18+</span>
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            This story carries mature themes meant for grown-up readers. Confirm
            your age to continue — you only need to do this once on this device.
          </p>
          <div className="mt-6 grid gap-2">
            <Button
              onClick={() => setMatureOk(true)}
              className="h-11 rounded-full bg-gradient-to-r from-red-600 to-rose-600 font-semibold text-white shadow-[0_0_24px_-6px_oklch(0.63_0.24_25/0.8)] transition-all hover:from-red-500 hover:to-rose-500"
            >
              <ShieldAlert className="mr-2 h-4 w-4" /> I am 18 or older — continue
            </Button>
            <Button variant="outline" onClick={onDecline} className="h-11 rounded-full">
              <ArrowLeft className="mr-2 h-4 w-4" /> Take me back
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

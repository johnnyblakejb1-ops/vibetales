"use client";

// ============================================================
// The 18+ gate for Mature stories.
// A reader confirms their age ONCE on this device; after that,
// mature stories open normally. Until then, mature covers are
// blurred in lists and a full-screen check blocks the reader.
// ============================================================
import { Flame, ShieldAlert, ArrowLeft } from "lucide-react";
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
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-background/90 px-4 backdrop-blur-md">
      <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-red-500/30 bg-card shadow-2xl animate-in fade-in zoom-in-95 duration-300">
        <div className="bg-gradient-to-br from-red-700 to-rose-900 p-6 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 backdrop-blur">
            <Flame className="h-7 w-7 text-white" />
          </span>
          <p className="mt-3 text-xs font-bold uppercase tracking-widest text-white/80">
            Mature content
          </p>
          <p className="mt-1 text-2xl font-bold text-white">18+ only</p>
        </div>
        <div className="space-y-4 p-5 text-center">
          <p className="text-sm leading-relaxed text-muted-foreground">
            This story contains mature themes meant for grown-up readers.
            Please confirm your age to continue — you only need to do this
            once on this device.
          </p>
          <div className="grid gap-2">
            <Button
              onClick={() => setMatureOk(true)}
              className="h-11 bg-red-600 font-semibold text-white hover:bg-red-500"
            >
              <ShieldAlert className="mr-2 h-4 w-4" /> I am 18 or older — continue
            </Button>
            <Button variant="outline" onClick={onDecline} className="h-11">
              <ArrowLeft className="mr-2 h-4 w-4" /> Take me back
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

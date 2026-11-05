"use client";

// ============================================================
// VibeTales 2050 FX kit — the shared visual effects that make
// every page feel like one futuristic entertainment nexus.
// Aurora backdrop, neon section headers, glass bits.
// ============================================================
import { cn } from "@/lib/utils";

/** Fixed aurora backdrop — mounted once in the root layout. */
export function Aurora() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* drifting aurora orbs */}
      <div className="animate-aurora absolute -top-32 left-[8%] h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(circle,oklch(0.62_0.23_318/0.34),transparent_65%)] blur-3xl" />
      <div
        className="animate-aurora absolute top-[32%] right-[-6%] h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(circle,oklch(0.7_0.14_215/0.26),transparent_65%)] blur-3xl"
        style={{ animationDelay: "-6s" }}
      />
      <div
        className="animate-aurora absolute bottom-[-10%] left-[28%] h-[24rem] w-[24rem] rounded-full bg-[radial-gradient(circle,oklch(0.6_0.2_265/0.3),transparent_65%)] blur-3xl"
        style={{ animationDelay: "-11s" }}
      />
      {/* fine sci grid */}
      <div className="grid-overlay absolute inset-0" />
    </div>
  );
}

/** Futuristic section header — eyebrow, gradient title, action link. */
export function SectionHead({
  eyebrow,
  title,
  action,
  onAction,
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  action?: string;
  onAction?: () => void;
  className?: string;
}) {
  return (
    <div className={cn("mb-4 flex items-end justify-between gap-3", className)}>
      <div className="min-w-0">
        {eyebrow ? (
          <p className="eyebrow mb-1 flex items-center gap-2">
            <span className="rule-neon inline-block h-px w-6 align-middle" />
            {eyebrow}
          </p>
        ) : null}
        <h2 className="font-display text-lg font-bold tracking-tight sm:text-xl">{title}</h2>
      </div>
      {action ? (
        <button
          onClick={onAction}
          className="group shrink-0 text-xs font-semibold tracking-wide text-cyan-300 transition-colors hover:text-cyan-200"
        >
          {action}
          <span className="ml-1 inline-block transition-transform group-hover:translate-x-0.5">→</span>
        </button>
      ) : null}
    </div>
  );
}

/** Small glass stat chip used in hero bands and dashboards. */
export function StatChip({
  value,
  label,
  accent = "violet",
}: {
  value: React.ReactNode;
  label: string;
  accent?: "violet" | "cyan" | "fuchsia" | "gold";
}) {
  const glow: Record<string, string> = {
    violet: "text-violet-300 [text-shadow:0_0_18px_oklch(0.67_0.23_310/0.65)]",
    cyan: "text-cyan-300 [text-shadow:0_0_18px_oklch(0.79_0.13_215/0.65)]",
    fuchsia: "text-fuchsia-300 [text-shadow:0_0_18px_oklch(0.72_0.19_328/0.65)]",
    gold: "text-amber-300 [text-shadow:0_0_18px_oklch(0.83_0.16_85/0.6)]",
  };
  return (
    <div className="glass rounded-xl px-3.5 py-2.5">
      <p className={cn("font-display text-lg font-bold leading-none", glow[accent])}>{value}</p>
      <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{label}</p>
    </div>
  );
}

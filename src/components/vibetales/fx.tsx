"use client";

// ============================================================
// VibeTales 2050 FX kit v2 — the shared visual layer.
// Aurora backdrop + film grain, kinetic section headers with
// broadcast index numbers, holo stat chips.
// ============================================================
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/** Fixed backdrop — aurora orbs, sci grid and film grain. Mounted once in the root layout. */
export function Aurora() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="animate-aurora absolute -top-40 left-[6%] h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(circle,oklch(0.62_0.23_318/0.36),transparent_65%)] blur-3xl" />
      <div
        className="animate-aurora absolute top-[30%] right-[-8%] h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle,oklch(0.7_0.14_215/0.28),transparent_65%)] blur-3xl"
        style={{ animationDelay: "-6s" }}
      />
      <div
        className="animate-aurora absolute bottom-[-12%] left-[24%] h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(circle,oklch(0.6_0.2_265/0.32),transparent_65%)] blur-3xl"
        style={{ animationDelay: "-11s" }}
      />
      <div className="grid-overlay absolute inset-0" />
      {/* film grain over everything — the broadcast texture */}
      <div className="noise absolute inset-0" />
    </div>
  );
}

/**
 * Section header v2 — a broadcast index chip ("01 //"), a kinetic
 * gradient title and an optional ghost word printed behind.
 */
export function SectionHead({
  index,
  eyebrow,
  title,
  action,
  onAction,
  className,
}: {
  /** broadcast number, e.g. "01" — rendered in the index chip */
  index?: string;
  eyebrow?: string;
  title: React.ReactNode;
  action?: string;
  onAction?: () => void;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={cn("mb-4 flex items-end justify-between gap-3", className)}
    >
      <div className="min-w-0">
        <p className="mb-1.5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.3em] text-cyan-300/80">
          {index ? (
            <span className="rounded border border-cyan-400/30 bg-cyan-400/[0.07] px-1.5 py-0.5 font-mono text-[10px] tracking-[0.14em]">
              {index}
            </span>
          ) : (
            <span className="rule-neon inline-block h-px w-6" />
          )}
          {eyebrow}
        </p>
        <h2 className="font-display text-xl font-bold tracking-tight sm:text-2xl">{title}</h2>
      </div>
      {action ? (
        <button
          onClick={onAction}
          className="group shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-semibold tracking-wide text-cyan-300 transition-all hover:border-cyan-400/40 hover:bg-cyan-400/10"
        >
          {action}
          <span className="ml-1 inline-block transition-transform group-hover:translate-x-0.5">→</span>
        </button>
      ) : null}
    </motion.div>
  );
}

/** Giant kinetic display heading — the 2050 hero typography. */
export function KineticTitle({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={cn("grad-kinetic font-display font-extrabold", className)}>{children}</span>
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
    <div className="glass glass-top relative rounded-xl px-3.5 py-2.5">
      <p className={cn("font-display text-lg font-bold leading-none", glow[accent])}>{value}</p>
      <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </p>
    </div>
  );
}

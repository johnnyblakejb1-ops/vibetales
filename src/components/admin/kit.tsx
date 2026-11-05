"use client";

// ============================================================
// Owner Room UI kit — the five building blocks every tab is
// made of: Panel, FieldLabel, StatCard, GuideCard, Loader.
// One consistent glass style, one place to change it.
// ============================================================
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type Tone = "violet" | "cyan" | "fuchsia" | "gold" | "emerald";

const TONES: Record<Tone, { ring: string; text: string; chip: string }> = {
  violet: { ring: "border-violet-500/30", text: "text-violet-300", chip: "bg-violet-500/12 text-violet-300" },
  cyan: { ring: "border-cyan-500/30", text: "text-cyan-300", chip: "bg-cyan-500/12 text-cyan-300" },
  fuchsia: { ring: "border-fuchsia-500/30", text: "text-fuchsia-300", chip: "bg-fuchsia-500/12 text-fuchsia-300" },
  gold: { ring: "border-amber-500/30", text: "text-amber-300", chip: "bg-amber-500/12 text-amber-300" },
  emerald: { ring: "border-emerald-500/30", text: "text-emerald-300", chip: "bg-emerald-500/12 text-emerald-300" },
};

/** The glass panel every module lives in. */
export function Panel({
  icon,
  tone = "violet",
  title,
  sub,
  action,
  children,
  className,
}: {
  icon: React.ReactNode;
  tone?: Tone;
  title: string;
  sub?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  const t = TONES[tone];
  return (
    <section className={cn("glass glass-top relative rounded-2xl p-5", t.ring, className)}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl", t.chip)}>
            {icon}
          </span>
          <div>
            <h2 className="font-display font-bold leading-tight">{title}</h2>
            {sub ? <p className="mt-0.5 max-w-xl text-xs text-muted-foreground">{sub}</p> : null}
          </div>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function FieldLabel({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <Label htmlFor={htmlFor} className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
      {children}
    </Label>
  );
}

/** Big clickable number for the Overview. */
export function StatCard({
  value,
  label,
  hint,
  tone,
  onClick,
}: {
  value: number | string;
  label: string;
  hint: string;
  tone: Exclude<Tone, "fuchsia">;
  onClick: () => void;
}) {
  const t = TONES[tone];
  const shadow: Record<string, string> = {
    violet: "[text-shadow:0_0_18px_oklch(0.67_0.23_310/0.65)]",
    cyan: "[text-shadow:0_0_18px_oklch(0.79_0.13_215/0.65)]",
    gold: "[text-shadow:0_0_18px_oklch(0.83_0.16_85/0.6)]",
    emerald: "[text-shadow:0_0_18px_oklch(0.75_0.17_162/0.65)]",
  };
  return (
    <button onClick={onClick} className="glass card-neon rounded-2xl p-4 text-left">
      <p className={cn("font-display text-3xl font-extrabold leading-none", t.text, shadow[tone])}>{value}</p>
      <p className="mt-2 text-xs font-bold">{label}</p>
      <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{hint}</p>
    </button>
  );
}

/** Small "what does this tab do" card, also clickable. */
export function GuideCard({
  icon,
  tone,
  title,
  body,
  onClick,
}: {
  icon: React.ReactNode;
  tone: Tone;
  title: string;
  body: string;
  onClick: () => void;
}) {
  const t = TONES[tone];
  return (
    <button onClick={onClick} className="glass card-neon rounded-2xl p-4 text-left">
      <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl", t.chip)}>{icon}</span>
      <p className="mt-3 font-display text-sm font-bold">{title}</p>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{body}</p>
    </button>
  );
}

/** The room's spinner. */
export function Loader({ big = false, className }: { big?: boolean; className?: string }) {
  return (
    <svg
      className={cn("animate-spin text-fuchsia-400", big ? "h-7 w-7" : "h-3.5 w-3.5", className)}
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path d="M22 12a10 10 0 0 1-10 10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

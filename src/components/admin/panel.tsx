"use client";

// ============================================================
// Owner Room building blocks — one consistent glass panel style
// for every module of the mission control.
// ============================================================
import { cn } from "@/lib/utils";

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
  tone?: "violet" | "cyan" | "fuchsia" | "gold" | "emerald";
  title: string;
  sub?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  const tones: Record<string, { ring: string; text: string; chip: string }> = {
    violet: { ring: "border-violet-500/30", text: "text-violet-300", chip: "bg-violet-500/12 text-violet-300" },
    cyan: { ring: "border-cyan-500/30", text: "text-cyan-300", chip: "bg-cyan-500/12 text-cyan-300" },
    fuchsia: { ring: "border-fuchsia-500/30", text: "text-fuchsia-300", chip: "bg-fuchsia-500/12 text-fuchsia-300" },
    gold: { ring: "border-amber-500/30", text: "text-amber-300", chip: "bg-amber-500/12 text-amber-300" },
    emerald: { ring: "border-emerald-500/30", text: "text-emerald-300", chip: "bg-emerald-500/12 text-emerald-300" },
  };
  const t = tones[tone];
  return (
    <section className={cn("glass rounded-2xl p-5", t.ring, className)}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl", t.chip)}>
            {icon}
          </span>
          <div>
            <h2 className="font-display font-bold leading-tight">{title}</h2>
            {sub ? <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p> : null}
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

import { Label } from "@/components/ui/label";

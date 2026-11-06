"use client";

// ============================================================
// VibeMark — the ORIGINAL VibeTales flame mark, restored.
// The classic amber→rose gradient tile with the white flame —
// exactly the logo the site launched with (see
// https://vibetales.vercel.app) — with its gentle flame
// flicker and a soft warm halo in the AURORA design system.
// Used in the header, footer, auth dialog, story posters and
// the PWA icons (regenerate those with: node scripts/gen-brand.mjs).
// ============================================================
import { cn } from "@/lib/utils";

export function VibeMark({
  size = 36,
  className,
  orbit = true,
  glow = true,
}: {
  size?: number;
  className?: string;
  /** kept for API compatibility — the original mark has no ring */
  orbit?: boolean;
  /** soft warm halo under the tile */
  glow?: boolean;
}) {
  const uid = glow ? "vtf" : "vtfn";
  return (
    <span
      className={cn("relative inline-block shrink-0 leading-none", className)}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <svg viewBox="0 0 48 48" width={size} height={size} className="block">
        <defs>
          {/* the original tile gradient — amber into rose */}
          <linearGradient id={`${uid}-tile`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#e11d48" />
          </linearGradient>
          {/* warm halo bleeding from the tile */}
          <linearGradient id={`${uid}-halo`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#fb7185" />
          </linearGradient>
          {glow && (
            <filter id={`${uid}-bleed`} x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="3.2" />
            </filter>
          )}
        </defs>

        {/* warm halo — the mark lighting the space around it */}
        {glow && (
          <rect
            x="7.5"
            y="7.5"
            width="33"
            height="33"
            rx="8.2"
            fill={`url(#${uid}-halo)`}
            filter={`url(#${uid}-bleed)`}
            opacity="0.5"
          />
        )}

        {/* the classic tile — amber→rose, rounded like the original */}
        <rect x="5" y="5" width="38" height="38" rx="9.5" fill={`url(#${uid}-tile)`} />

        {/* the flame — white, flickering gently like it always did */}
        <g className="animate-flame" style={{ transformOrigin: "24px 30px" }}>
          <path
            transform="translate(13.5 13.5) scale(0.875)"
            d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </span>
  );
}

/** Full wordmark — mark + "VibeTales" lockup (Tales in amber, like the original). */
export function VibeWordmark({
  compact = false,
  size = 36,
  className,
  textClass,
}: {
  compact?: boolean;
  size?: number;
  className?: string;
  textClass?: string;
}) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <VibeMark size={size} />
      {!compact && (
        <span
          className={cn("font-display text-lg font-bold tracking-tight", textClass)}
          style={{ fontSize: size * 0.52 }}
        >
          Vibe<span className="text-amber-500">Tales</span>
        </span>
      )}
    </span>
  );
}

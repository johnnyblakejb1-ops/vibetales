"use client";

// ============================================================
// VibeMark — the ORIGINAL VibeTales bolt mark, restored.
// The classic dark tile with the white Z-bolt and its gentle
// breathing animation — the logo the site launched with — now
// floating inside the AURORA 2050 design system: an optional
// orbital ring and a soft aurora halo underneath.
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
  /** render the orbital ring */
  orbit?: boolean;
  /** soft aurora halo under the tile */
  glow?: boolean;
}) {
  const uid = orbit ? "vtz-o" : "vtz";
  return (
    <span
      className={cn("relative inline-block shrink-0 leading-none", className)}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <svg viewBox="0 0 48 48" width={size} height={size} className="block">
        <defs>
          {/* the orbit ring light */}
          <linearGradient id={`${uid}-ring`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#e879f9" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.95" />
          </linearGradient>
          {/* aurora halo — cyan enters, violet blooms, fuchsia burns */}
          <linearGradient id={`${uid}-halo`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="55%" stopColor="#a78bfa" />
            <stop offset="100%" stopColor="#e879f9" />
          </linearGradient>
          {glow && (
            <filter id={`${uid}-bleed`} x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="3.4" />
            </filter>
          )}
        </defs>

        {/* aurora halo — the mark lighting up the space around it */}
        {glow && (
          <rect
            x="7.8"
            y="7.8"
            width="32.4"
            height="32.4"
            rx="4.8"
            fill={`url(#${uid}-halo)`}
            filter={`url(#${uid}-bleed)`}
            opacity="0.55"
          />
        )}

        {/* orbital ring — two light arcs, slowly rotating */}
        {orbit && (
          <g className="animate-orbit" style={{ transformOrigin: "24px 24px" }}>
            <path
              d="M24 3.2 42 13.6v20.8L24 44.8 6 34.4V13.6Z"
              fill="none"
              stroke={`url(#${uid}-ring)`}
              strokeWidth="1.3"
              strokeDasharray="42 152"
              strokeLinecap="round"
              opacity="0.95"
            />
            <path
              d="M24 3.2 42 13.6v20.8L24 44.8 6 34.4V13.6Z"
              fill="none"
              stroke={`url(#${uid}-ring)`}
              strokeWidth="0.9"
              strokeDasharray="14 180"
              strokeLinecap="round"
              opacity="0.7"
              transform="rotate(150 24 24)"
            />
            {/* ring node — a small satellite dot riding the hexagon */}
            <circle cx="24" cy="3.2" r="1.3" fill="#67e8f9" opacity="0.9" />
          </g>
        )}

        {/* the classic tile — dark slab, white rim, restored exactly */}
        <g transform="translate(6 6) scale(1.2)">
          <path
            d="M24.51,28.51H5.49c-2.21,0-4-1.79-4-4V5.49c0-2.21,1.79-4,4-4h19.03c2.21,0,4,1.79,4,4v19.03 C28.51,26.72,26.72,28.51,24.51,28.51z"
            fill="#2D2D2D"
            stroke="#FFFFFF"
            strokeWidth="0.75"
            strokeMiterlimit="10"
          />
          {/* the bolt — breathing, like it always did */}
          <g className="animate-z-breathe">
            <path fill="#FFFFFF" d="M15.47,7.1l-1.3,1.85c-0.2,0.29-0.54,0.47-0.9,0.47h-7.1V7.09C6.16,7.1,15.47,7.1,15.47,7.1z" />
            <polygon fill="#FFFFFF" points="24.3,7.1 13.14,22.91 5.7,22.91 16.86,7.1" />
            <path fill="#FFFFFF" d="M14.53,22.91l1.31-1.86c0.2-0.29,0.54-0.47,0.9-0.47h7.09v2.33H14.53z" />
          </g>
        </g>
      </svg>
    </span>
  );
}

/** Full wordmark — mark + "VibeTales" lockup. */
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
          className={cn("font-display text-lg font-extrabold tracking-tight", textClass)}
          style={{ fontSize: size * 0.52 }}
        >
          Vibe<span className="grad-text">Tales</span>
        </span>
      )}
    </span>
  );
}

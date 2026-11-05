"use client";

// ============================================================
// VibeMark — the VibeTales 2050 brand mark.
// The classic flame, reborn: a holographic flame core burning
// inside an orbital hex ring. Layered gradients (violet →
// fuchsia skin, cyan core), a soft light bleed, and an optional
// slow orbiting ring. Used in the header, footer, docks, auth
// and the PWA icons.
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
  /** render the orbital hex ring */
  orbit?: boolean;
  /** soft light bleed under the flame */
  glow?: boolean;
}) {
  const uid = orbit ? "vtm-o" : "vtm";
  return (
    <span
      className={cn("relative inline-block shrink-0 leading-none", className)}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <svg viewBox="0 0 48 48" width={size} height={size} className="block">
        <defs>
          <linearGradient id={`${uid}-skin`} x1="14%" y1="8%" x2="86%" y2="96%">
            <stop offset="0%" stopColor="#a78bfa" />
            <stop offset="48%" stopColor="#d946ef" />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>
          <linearGradient id={`${uid}-core`} x1="30%" y1="20%" x2="70%" y2="100%">
            <stop offset="0%" stopColor="#e0faff" />
            <stop offset="55%" stopColor="#67e8f9" />
            <stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>
          <linearGradient id={`${uid}-ring`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#d946ef" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.9" />
          </linearGradient>
          {glow && (
            <filter id={`${uid}-bleed`} x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="2.6" />
            </filter>
          )}
        </defs>

        {/* light bleed — the flame lighting up the space around it */}
        {glow && (
          <path
            d="M24 7.5c-.9 4.6-6.2 7.6-7.4 12.6a9.9 9.9 0 1 0 15 0C30.4 16.6 28 14.4 26.6 11.6c-.7 2.2-1.7 3.5-2.9 4.3.9-3.3.5-6-.7-8.4Z"
            fill={`url(#${uid}-skin)`}
            filter={`url(#${uid}-bleed)`}
            opacity="0.85"
          />
        )}

        {/* orbital hex ring — two arcs, rotating slowly */}
        {orbit && (
          <g className="animate-orbit" style={{ transformOrigin: "24px 24px" }}>
            <path
              d="M24 3.4 41.8 13.7v20.6L24 44.6 6.2 34.3V13.7Z"
              fill="none"
              stroke={`url(#${uid}-ring)`}
              strokeWidth="1.4"
              strokeDasharray="46 150"
              strokeLinecap="round"
              opacity="0.9"
            />
            <path
              d="M24 3.4 41.8 13.7v20.6L24 44.6 6.2 34.3V13.7Z"
              fill="none"
              stroke={`url(#${uid}-ring)`}
              strokeWidth="1"
              strokeDasharray="18 178"
              strokeLinecap="round"
              opacity="0.65"
              transform="rotate(140 24 24)"
            />
          </g>
        )}

        {/* the flame — breathing */}
        <g className="animate-flame" style={{ transformOrigin: "24px 40px" }}>
          <path
            d="M24 7.5c-.9 4.6-6.2 7.6-7.4 12.6a9.9 9.9 0 1 0 15 0C30.4 16.6 28 14.4 26.6 11.6c-.7 2.2-1.7 3.5-2.9 4.3.9-3.3.5-6-.7-8.4Z"
            fill={`url(#${uid}-skin)`}
          />
          <path
            d="M24.1 17.4c-.5 2.6-3.4 4.3-4.1 7.1a5.6 5.6 0 1 0 8.6 0c-.7-2-2-3.2-2.8-4.8-.4 1.2-1 2-1.8 2.5.5-1.9.4-3.4.1-4.8Z"
            fill={`url(#${uid}-core)`}
          />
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

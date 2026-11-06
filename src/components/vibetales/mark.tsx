"use client";

// ============================================================
// VibeMark 3.0 — the VibeTales brand mark, 2050 edition.
// The classic flame silhouette, reborn as plasma: a violet→
// fuchsia energy skin, a white-hot cyan core, a plasma sheen
// highlight, a soft light bleed and the orbital hex ring.
// Used in the header, footer, docks, auth and the PWA icons.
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
  const uid = orbit ? "vtm3-o" : "vtm3";
  return (
    <span
      className={cn("relative inline-block shrink-0 leading-none", className)}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <svg viewBox="0 0 48 48" width={size} height={size} className="block">
        <defs>
          {/* plasma skin — violet enters, fuchsia burns, violet grounds */}
          <linearGradient id={`${uid}-skin`} x1="14%" y1="8%" x2="86%" y2="96%">
            <stop offset="0%" stopColor="#a78bfa" />
            <stop offset="42%" stopColor="#e879f9" />
            <stop offset="74%" stopColor="#d946ef" />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>
          {/* white-hot core */}
          <linearGradient id={`${uid}-core`} x1="30%" y1="20%" x2="70%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="40%" stopColor="#e0faff" />
            <stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>
          {/* the orbit ring light */}
          <linearGradient id={`${uid}-ring`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#e879f9" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.95" />
          </linearGradient>
          {/* sheen — the specular streak on the flame's left edge */}
          <linearGradient id={`${uid}-sheen`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          {glow && (
            <filter id={`${uid}-bleed`} x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="2.8" />
            </filter>
          )}
        </defs>

        {/* light bleed — the flame lighting up the space around it */}
        {glow && (
          <path
            d="M24 6.6c-1 4.9-6.5 8-7.8 13.4a10.4 10.4 0 1 0 15.8 0C30.7 16.4 28.2 14 26.7 11c-.7 2.3-1.7 3.7-3 4.5 1-3.5.6-6.4-.7-8.9Z"
            fill={`url(#${uid}-skin)`}
            filter={`url(#${uid}-bleed)`}
            opacity="0.9"
          />
        )}

        {/* orbital hex ring — two light arcs, slowly rotating */}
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

        {/* the plasma flame — breathing */}
        <g className="animate-flame" style={{ transformOrigin: "24px 40px" }}>
          {/* outer skin */}
          <path
            d="M24 6.6c-1 4.9-6.5 8-7.8 13.4a10.4 10.4 0 1 0 15.8 0C30.7 16.4 28.2 14 26.7 11c-.7 2.3-1.7 3.7-3 4.5 1-3.5.6-6.4-.7-8.9Z"
            fill={`url(#${uid}-skin)`}
          />
          {/* hot core */}
          <path
            d="M24.1 17.6c-.5 2.7-3.5 4.5-4.2 7.4a5.8 5.8 0 1 0 8.9 0c-.7-2.1-2-3.3-2.9-5-.4 1.3-1 2.1-1.9 2.6.5-2 .4-3.6.1-5Z"
            fill={`url(#${uid}-core)`}
          />
          {/* plasma sheen — a light streak on the upper-left edge */}
          <path
            d="M19.6 13.2c-1.7 2.3-3.1 4.4-3.4 6.8a.55.55 0 0 0 1 .4c1.6-2.2 3-4.5 3.4-6.6a.6.6 0 0 0-1-.6Z"
            fill={`url(#${uid}-sheen)`}
            opacity="0.7"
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

"use client";

// ============================================================
// The vault search box — gradient ring, glow on focus, and one
// honest placeholder. No explanations; a search box just says
// Search.
// ============================================================
import { Search } from "lucide-react";

export function YtSearchBox({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <div className="rounded-full bg-gradient-to-r from-violet-500/60 via-fuchsia-500/60 to-orange-500/50 p-[1.5px] shadow-[0_0_30px_-10px_rgba(168,85,247,0.65)] transition-shadow focus-within:shadow-[0_0_46px_-8px_rgba(217,70,239,0.8)]">
      <div className="relative flex items-center rounded-full bg-background">
        <Search className="pointer-events-none absolute left-4 h-4 w-4 text-fuchsia-300/80" />
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-full bg-transparent py-3.5 pl-11 pr-10 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none"
          aria-label="Search"
        />
        {value && (
          <button
            onClick={() => onChange("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full px-2 py-0.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
            aria-label="Clear search"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}

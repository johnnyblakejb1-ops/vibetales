"use client";

import { useEffect, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { ExternalLink } from "lucide-react";
import { site } from "@/config/site";

/**
 * Adsterra ad slot.
 * Renders a clearly-labelled placeholder until you paste your real
 * Adsterra unit code into src/config/site.ts — then it injects the
 * script automatically.
 */
export function AdSlot({
  variant = "banner",
  className = "",
}: {
  variant?: "banner" | "inline";
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const snippet =
    variant === "banner" ? site.adsterraBannerCode : site.adsterraInlineCode;

  useEffect(() => {
    if (!snippet || !ref.current) return;
    const el = ref.current;
    // Remove script tags from snippet, inject rest as markup.
    el.innerHTML = snippet.replace(/<script[\s\S]*?<\/script>/gi, "");
    const match = snippet.match(/<script[^>]*src=["']([^"']+)["'][^>]*>/i);
    if (match) {
      const s = document.createElement("script");
      s.async = true;
      s.dataset.cfasync = "false";
      s.src = match[1];
      el.appendChild(s);
    }
  }, [snippet]);

  if (snippet) return <div ref={ref} className={className} />;

  return (
    <div
      className={`rounded-xl border border-dashed border-amber-500/30 bg-amber-500/[0.04] px-4 py-3 text-center ${className}`}
      aria-hidden="true"
    >
      <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-amber-500/70">
        Advertisement
      </p>
      <p className="mt-0.5 text-[11px] text-muted-foreground">
        Adsterra slot — paste your unit code in src/config/site.ts
      </p>
    </div>
  );
}

/**
 * Adsterra Direct Link (Smartlink) — always honestly labelled "Sponsored".
 */
export function SponsoredLink({
  label = "Sponsored picks for you",
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  if (!site.sponsorUrl) return null;
  return (
    <a
      href={site.sponsorUrl}
      target="_blank"
      rel="sponsored noopener noreferrer"
      className={`group flex items-center justify-between rounded-xl border border-amber-500/25 bg-gradient-to-r from-amber-500/10 via-transparent to-rose-500/10 px-4 py-3 transition-colors hover:border-amber-500/50 ${className}`}
    >
      <span className="flex items-center gap-2">
        <Badge variant="outline" className="border-amber-500/40 text-[10px] uppercase tracking-wider text-amber-500">
          Ad
        </Badge>
        <span className="text-sm font-medium">{label}</span>
      </span>
      <ExternalLink className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
    </a>
  );
}

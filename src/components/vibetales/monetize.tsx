"use client";

import { Badge } from "@/components/ui/badge";
import { ExternalLink } from "lucide-react";
import { site } from "@/config/site";

/**
 * Adsterra Direct Link (Smartlink) — always honestly labelled "Sponsored".
 * Kept on purpose: one gentle, optional tap — no banner ads anywhere.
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
      className={`group flex items-center justify-between rounded-xl border border-violet-500/25 bg-gradient-to-r from-violet-500/10 via-transparent to-cyan-500/10 px-4 py-3 transition-colors hover:border-violet-500/50 ${className}`}
    >
      <span className="flex items-center gap-2">
        <Badge variant="outline" className="border-cyan-500/40 text-[10px] uppercase tracking-wider text-cyan-300">
          Ad
        </Badge>
        <span className="text-sm font-medium">{label}</span>
      </span>
      <ExternalLink className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
    </a>
  );
}

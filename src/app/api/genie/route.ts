// ============================================================
// /api/genie — THE GENIE ENGINE (2026 rebuild)
//
// One search over every verified VibeTales vault:
//   · Hollywood & Action   (licensed AVOD distributors)
//   · Classics Vault       (old-school witchcraft classics)
//   · Nollywood            (official release channels)
//   · Cinema Classics      (public-domain archive)
//   · Complete Series      (multi-episode shows)
//
// Everything is bundled data — zero external calls, zero scraping.
// Every result links to an in-app watch page playing the official
// embed, so the genie can never hand out a link that dies or
// breaks the law. The old scrape-the-piracy-site backend is gone
// for good: it never worked on serverless anyway (the target site
// blocks it) and it put the whole domain at risk.
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { actionMovies } from "@/lib/action";
import { classics } from "@/lib/classics";
import { nollywood } from "@/lib/nollywood";
import { movies as archiveMovies } from "@/lib/movies";
import { series } from "@/lib/yt-series";

export type GenieHit = {
  kind: string;
  title: string;
  sub: string;
  year: number | null;
  thumb: string;
  href: string;
};

const GENIE_INDEX: GenieHit[] = (() => {
  const hits: GenieHit[] = [];
  const seen = new Set<string>();
  const push = (h: GenieHit) => {
    if (seen.has(h.href)) return;
    seen.add(h.href);
    hits.push(h);
  };

  for (const m of actionMovies) {
    push({
      kind: "Hollywood & Action",
      title: m.title,
      sub: [m.studio, m.cast].filter(Boolean).join(" · "),
      year: m.year,
      thumb: m.thumb,
      href: `/movies/a/${m.videoId}`,
    });
  }
  for (const m of classics) {
    push({
      kind: "Classics Vault",
      title: m.title,
      sub: [m.group, m.cast].filter(Boolean).join(" · "),
      year: m.year,
      thumb: m.thumb,
      href: `/classics/${m.videoId}`,
    });
  }
  for (const m of nollywood) {
    push({
      kind: "Nollywood",
      title: m.title,
      sub: [m.studio, m.cast].filter(Boolean).join(" · "),
      year: m.year,
      thumb: m.thumb,
      href: `/movies/n/${m.videoId}`,
    });
  }
  for (const m of archiveMovies) {
    push({
      kind: "Cinema Classics",
      title: m.title,
      sub: m.genres.join(", "),
      year: m.year ?? null,
      thumb: m.thumb,
      href: `/movies/${m.slug}`,
    });
  }
  for (const s of series) {
    push({
      kind: "Complete Series",
      title: s.title,
      sub: `${s.studio} · ${s.episodes.length} episodes`,
      year: null,
      thumb: s.thumb,
      href: `/series/${s.playlistId}`,
    });
  }
  return hits;
})();

const genieVaultSize = GENIE_INDEX.length;

function scoreHit(q: string, hit: GenieHit): number {
  const t = hit.title.toLowerCase();
  const s = hit.sub.toLowerCase();
  let sc = 0;
  if (t === q) sc += 120;
  else if (t.startsWith(q)) sc += 90;
  else if (t.includes(q)) sc += 70;
  for (const tok of q.split(/\s+/)) {
    if (!tok) continue;
    if (t.includes(tok)) sc += 25;
    else if (s.includes(tok)) sc += 8;
  }
  return sc;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();

  if (!q || q.length < 2) {
    return NextResponse.json({ results: [], total: genieVaultSize, query: q });
  }

  const results = GENIE_INDEX.map((hit) => ({ hit, sc: scoreHit(q, hit) }))
    .filter((x) => x.sc > 0)
    .sort((a, b) => b.sc - a.sc || a.hit.title.localeCompare(b.hit.title))
    .slice(0, 30)
    .map((x) => x.hit);

  return NextResponse.json({
    results,
    total: genieVaultSize,
    query: q,
  });
}

"use client";

// ============================================================
// NOLLYWOOD BROWSE — the Nigerian movie wall with live search.
// Type a title, an actor, or a channel ("Isakaba" lives in the
// Classics vault; this one is the newest full movies). No query
// = the original per-channel shelves, exactly as before.
// ============================================================
import { useMemo, useState } from "react";
import Link from "next/link";
import { SearchX, Youtube } from "lucide-react";
import { cn } from "@/lib/utils";
import { YtSearchBox } from "./yt-search-box";
import type { NollyMovie } from "@/lib/nollywood";

function NollyCard({ href, title, studio, thumb }: { href: string; title: string; studio: string; thumb: string }) {
  return (
    <Link
      href={href}
      className="group overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.03] transition-all hover:border-violet-400/40"
    >
      <div className="relative aspect-video overflow-hidden bg-black">
        <div
          aria-hidden
          className="absolute inset-0 scale-110 blur-lg saturate-[1.3]"
          style={{ backgroundImage: `url(${thumb})`, backgroundSize: "cover" }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={thumb}
          alt={`${title} cover`}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
        <span className="absolute bottom-1.5 left-2 rounded bg-black/60 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white/90">
          {studio}
        </span>
        <span className="absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-violet-600/90 text-white shadow-lg">
            <Youtube className="h-5 w-5" />
          </span>
        </span>
      </div>
      <p className="line-clamp-2 px-2.5 py-2 text-[11.5px] font-semibold leading-tight text-foreground/90">
        {title}
      </p>
    </Link>
  );
}

export function NollywoodBrowse({
  nollywood,
  channels,
  extra,
}: {
  nollywood: NollyMovie[];
  channels: Array<{ studio: string; items: NollyMovie[] }>;
  // e.g. the Hollywood/action catalog — searched together, distinct hrefs
  extra?: Array<NollyMovie & { href: string }>;
}) {
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();

  const pool = useMemo(() => {
    const base = nollywood.map((m) => ({
      videoId: m.videoId,
      title: m.title,
      cast: m.cast,
      studio: m.studio,
      thumb: m.thumb,
      href: `/movies/n/${m.videoId}`,
    }));
    return extra ? [...base, ...extra] : base;
  }, [nollywood, extra]);

  const results = useMemo(() => {
    if (!query) return [];
    return pool.filter((m) =>
      [m.title, m.cast, m.studio].join(" ").toLowerCase().includes(query),
    );
  }, [pool, query]);

  return (
    <div>
      <div className="mb-8">
        <YtSearchBox value={q} onChange={setQ} placeholder="Search — e.g. My Therapist" />
        {query && (
          <p className="mt-2 px-2 text-[11px] text-muted-foreground/70">
            {results.length} found
          </p>
        )}
      </div>

      {query ? (
        results.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {results.map((m) => (
              <NollyCard key={m.href} href={m.href} title={m.title} studio={m.studio} thumb={m.thumb} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <SearchX className="h-8 w-8 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">
              No match for &ldquo;{q}&rdquo; yet. Old-school title?{" "}
              <Link href="/classics" className="text-fuchsia-300 underline underline-offset-2">
                Open Classics
              </Link>
            </p>
          </div>
        )
      ) : (
        channels.map((ch) => (
          <section key={ch.studio} className="mb-10">
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">
                {ch.studio}
              </h2>
              <span className="text-[11px] text-muted-foreground/70">{ch.items.length} movies</span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {ch.items.map((m) => (
                <NollyCard key={m.videoId} href={`/movies/n/${m.videoId}`} title={m.title} studio={m.studio} thumb={m.thumb} />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}

export { NollyCard };

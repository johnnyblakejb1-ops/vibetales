"use client";

// ============================================================
// VAULT BROWSE — shared wall for the French & Cameroon vaults.
// One beautiful search box (no lectures), then the shelves.
// Optional romance rail leads the page (Cameroon's Top Romance).
// ============================================================
import { useMemo, useState } from "react";
import { YtSearchBox } from "./yt-search-box";
import { NollyCard } from "./nollywood-browse";
import type { YtMovie } from "@/lib/yt-title";

export function YtVaultBrowse({
  items,
  channels,
  hrefBase,
  placeholder,
  romanceTitle,
  romance,
}: {
  items: YtMovie[];
  channels: Array<{ studio: string; items: YtMovie[] }>;
  hrefBase: string;
  placeholder: string;
  romanceTitle?: string;
  romance?: YtMovie[];
}) {
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();

  const results = useMemo(() => {
    if (!query) return [];
    return items.filter((m) =>
      [m.title, m.cast, m.studio].join(" ").toLowerCase().includes(query),
    );
  }, [items, query]);

  return (
    <div>
      <div className="mb-8">
        <YtSearchBox value={q} onChange={setQ} placeholder={placeholder} />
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
              <NollyCard
                key={m.videoId}
                href={`${hrefBase}/${m.videoId}`}
                title={m.title}
                studio={m.studio}
                thumb={m.thumb}
              />
            ))}
          </div>
        ) : (
          <p className="py-14 text-center text-sm text-muted-foreground">
            No match for &ldquo;{q}&rdquo; yet — the daily hunt keeps looking.
          </p>
        )
      ) : (
        <>
          {romanceTitle && romance && romance.length > 0 && (
            <section className="mb-10">
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="bg-gradient-to-r from-rose-300 via-fuchsia-300 to-orange-300 bg-clip-text text-sm font-bold uppercase tracking-[0.2em] text-transparent">
                  {romanceTitle}
                </h2>
                <span className="text-[11px] text-muted-foreground/70">{romance.length} movies</span>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {romance.map((m) => (
                  <NollyCard
                    key={m.videoId}
                    href={`${hrefBase}/${m.videoId}`}
                    title={m.title}
                    studio={m.studio}
                    thumb={m.thumb}
                  />
                ))}
              </div>
            </section>
          )}

          {channels.map((ch) => (
            <section key={ch.studio} className="mb-10">
              <div className="mb-3 flex items-baseline justify-between">
                <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">
                  {ch.studio}
                </h2>
                <span className="text-[11px] text-muted-foreground/70">{ch.items.length} movies</span>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {ch.items.map((m) => (
                  <NollyCard
                    key={m.videoId}
                    href={`${hrefBase}/${m.videoId}`}
                    title={m.title}
                    studio={m.studio}
                    thumb={m.thumb}
                  />
                ))}
              </div>
            </section>
          ))}
        </>
      )}
    </div>
  );
}

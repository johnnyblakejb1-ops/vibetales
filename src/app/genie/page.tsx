"use client";

// ============================================================
// GENIE DANCER 2050.15 — his leg grew back, and he dances again.
// One wish, three grails:
//   · VAULT  — ~1,300 verified full movies & shows already here
//   · LIVE   — fresh official-channel full movies, verified at
//              wish-time through YouTube's oEmbed whitelist
//   · TRAIL  — new studio titles (Matrix, Moana…): official
//              trailer on the spot + the map to every legal stream
// The genie dances while he works, dances when he grants, and
// dances on demand (the button, or just wish for "dance").
// ============================================================
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ExternalLink, PartyPopper, Search, Sparkles, Zap } from "lucide-react";
import { BottomNav } from "@/components/vibetales/shell";
import { cn } from "@/lib/utils";

type GenieHit = {
  kind: string;
  title: string;
  sub: string;
  year: number | null;
  thumb: string;
  href: string;
};
type LiveHit = { videoId: string; title: string; author: string; thumb: string };
type TrailHit = { trailer: LiveHit | null; where: string };
type Payload = {
  query: string;
  vault: GenieHit[];
  live: LiveHit[];
  trail: TrailHit | null;
  total: number;
};

const KIND_STYLE: Record<string, string> = {
  "Hollywood & Action": "bg-cyan-500/80",
  "Classics Vault": "bg-fuchsia-500/80",
  Nollywood: "bg-violet-500/80",
  "Cinema Classics": "bg-amber-500/80",
  "Complete Series": "bg-emerald-500/80",
};

const SUGGESTIONS = [
  "The Matrix",
  "Moana",
  "kung fu",
  "Isakaba",
  "Karishika",
  "western",
  "Anime",
  "dance",
];

export default function GenieDancerPage() {
  const [query, setQuery] = useState("");
  const [payload, setPayload] = useState<Payload | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [dancing, setDancing] = useState(false);
  const [playing, setPlaying] = useState<{ src: string; title: string } | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const danceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function dance(ms: number) {
    if (danceTimer.current) clearTimeout(danceTimer.current);
    setDancing(true);
    danceTimer.current = setTimeout(() => setDancing(false), ms);
  }

  async function runSearch(q: string) {
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setLoading(true);
    setSearched(true);
    try {
      const deep = q.trim().length >= 4 ? "&deep=1" : "";
      const res = await fetch(`/api/genie?q=${encodeURIComponent(q)}${deep}`, {
        signal: ac.signal,
      });
      const data = (await res.json()) as Payload;
      setPayload(data);
      if ((data.vault?.length ?? 0) + (data.live?.length ?? 0) > 0) dance(2200);
    } catch {
      /* aborted — a newer wish is running */
    } finally {
      setLoading(false);
    }
  }

  // live search — the genie answers while you type
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setPayload(null);
      setSearched(false);
      setLoading(false);
      return;
    }
    const t = setTimeout(() => runSearch(q), 320);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  useEffect(() => () => { if (danceTimer.current) clearTimeout(danceTimer.current); }, []);

  function handleInput(q: string) {
    setQuery(q);
    if (q.trim().toLowerCase() === "dance") dance(6000);
  }

  const vault = payload?.vault ?? [];
  const live = payload?.live ?? [];
  const trail = payload?.trail ?? null;
  const fullGrants = vault.length + live.length;

  const genieLine = loading
    ? "Dancing up your wish…"
    : fullGrants > 0
      ? `Wish granted — ${fullGrants} full movie${fullGrants === 1 ? "" : "s"}, free, right here. Now watch the dance!`
      : trail?.trailer
        ? "No free full movie of that one exists anywhere legal — so I brought the official trailer on the spot and drew you the map to every screen it streams on."
        : trail
          ? "That one hides in the pay-wall towers — the map is attached, go peek where it streams."
          : searched
            ? "The wish-box came back quiet… whisper another title and I'll dance again."
            : "";

  return (
    <main className="min-h-dvh bg-background">
      <style>{`
        @keyframes genie-float {
          0%, 100% { transform: translateY(0) rotate(-3deg); }
          50% { transform: translateY(-10px) rotate(3deg); }
        }
        @keyframes genie-dance {
          0% { transform: translateY(0) rotate(0deg) scale(1); }
          15% { transform: translateY(-16px) rotate(-16deg) scale(1.08); }
          30% { transform: translateY(0) rotate(16deg) scale(1); }
          45% { transform: translateY(-16px) rotate(-16deg) scale(1.08); }
          60% { transform: translateY(0) rotate(16deg) scale(1); }
          75% { transform: translateY(-10px) rotate(-10deg) scale(1.04); }
          100% { transform: translateY(0) rotate(0deg) scale(1); }
        }
        .genie-idle { animation: genie-float 3.4s ease-in-out infinite; }
        .genie-dancing { animation: genie-dance 0.85s ease-in-out infinite; }
        @keyframes genie-glow {
          0%, 100% { opacity: 0.35; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.15); }
        }
        .genie-glow { animation: genie-glow 2.2s ease-in-out infinite; }
      `}</style>

      <div className="mx-auto w-full max-w-5xl px-4 pb-28 pt-10 sm:px-6">
        {/* the genie himself */}
        <div className="mb-2 flex flex-col items-center">
          <div className="relative grid h-32 w-32 place-items-center">
            <span
              aria-hidden
              className="genie-glow absolute inset-0 rounded-full bg-gradient-to-tr from-violet-600/50 via-fuchsia-500/40 to-cyan-400/40 blur-2xl"
            />
            <span
              role="img"
              aria-label="Genie Dancer"
              className={cn(
                "relative select-none text-[64px] leading-none drop-shadow-[0_0_18px_rgba(217,70,239,0.45)]",
                dancing ? "genie-dancing" : "genie-idle",
              )}
            >
              🧞‍♂️
            </span>
          </div>

          <div className="mt-1 flex items-center gap-2">
            <h1 className="font-display text-3xl font-extrabold sm:text-4xl">
              <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
                Genie Dancer
              </span>
            </h1>
            <button
              type="button"
              onClick={() => dance(4000)}
              className="flex items-center gap-1.5 rounded-full border border-fuchsia-400/40 bg-fuchsia-500/10 px-3 py-1 text-[11px] font-bold text-fuchsia-300 transition-all hover:bg-fuchsia-500/20 active:scale-95"
              aria-label="Make the genie dance"
            >
              <PartyPopper className="h-3.5 w-3.5" />
              Dance
            </button>
          </div>

          {genieLine && (
            <p className="mx-auto mt-2 max-w-xl text-center text-sm font-medium leading-relaxed text-foreground/85">
              <Sparkles className="mr-1 inline h-3.5 w-3.5 text-fuchsia-400" />
              {genieLine}
            </p>
          )}
        </div>

        {/* the wish box */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const q = query.trim();
            if (q.toLowerCase() === "dance") { dance(5000); return; }
            if (q.length >= 2) runSearch(q);
          }}
          className="mx-auto mb-6 mt-5 flex max-w-2xl gap-2"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
            <input
              type="text"
              value={query}
              onChange={(e) => handleInput(e.target.value)}
              placeholder={'Make a wish — “The Matrix”, “Moana”, “kung fu”, “Isakaba”…'}
              className="w-full rounded-full border border-white/10 bg-white/[0.04] py-3 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground/50 focus:border-fuchsia-400/60 focus:outline-none"
              aria-label="Make a wish"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3 text-sm font-bold text-white shadow-lg transition-all hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Dancing…" : "Grant"}
          </button>
        </form>

        {!searched && (
          <div className="mx-auto mb-8 flex max-w-2xl flex-wrap justify-center gap-1.5">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => handleInput(s)}
                className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-[11px] font-semibold text-muted-foreground transition-all hover:border-fuchsia-400/40 hover:text-foreground"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {/* now granting — inline player */}
        {playing && (
          <div className="mx-auto mb-8 max-w-3xl">
            <p className="mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.25em] text-muted-foreground/70">
              <span>Now granting</span>
              <button
                type="button"
                onClick={() => setPlaying(null)}
                className="text-[10px] normal-case tracking-normal text-muted-foreground hover:text-foreground"
              >
                close player
              </button>
            </p>
            <div className="overflow-hidden rounded-2xl border border-fuchsia-400/25 bg-black shadow-[0_0_40px_rgba(217,70,239,0.15)]">
              <div className="aspect-video">
                <iframe
                  key={playing.src}
                  src={playing.src}
                  title={playing.title}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
              <p className="truncate px-3 py-2 text-xs font-semibold text-foreground/90">
                {playing.title}
              </p>
            </div>
          </div>
        )}

        {/* GRAIL 1 — the vault */}
        {vault.length > 0 && (
          <>
            <p className="mb-3 text-center text-[11px] font-bold uppercase tracking-[0.25em] text-muted-foreground/60">
              <Sparkles className="mr-1 inline h-3 w-3" />
              from the vaults — plays in-app
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {vault.map((r) => (
                <Link
                  key={r.href}
                  href={r.href}
                  className="group overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.03] transition-all hover:border-fuchsia-400/40"
                >
                  <div className="relative aspect-video overflow-hidden bg-black">
                    <div
                      aria-hidden
                      className="absolute inset-0 scale-110 blur-lg saturate-[1.3]"
                      style={{ backgroundImage: `url(${r.thumb})`, backgroundSize: "cover" }}
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={r.thumb}
                      alt={`${r.title} cover`}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                    <span
                      className={cn(
                        "absolute bottom-1.5 left-2 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white",
                        KIND_STYLE[r.kind] || "bg-black/60",
                      )}
                    >
                      {r.kind}
                    </span>
                    <span className="absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      <span className="grid h-11 w-11 place-items-center rounded-full bg-fuchsia-600/90 text-white shadow-lg">
                        <Zap className="h-5 w-5" />
                      </span>
                    </span>
                  </div>
                  <p className="line-clamp-2 px-2.5 pt-2 text-[11.5px] font-semibold leading-tight text-foreground/90">
                    {r.title}
                    {r.year != null && (
                      <span className="ml-1 text-muted-foreground">({r.year})</span>
                    )}
                  </p>
                  {r.sub && (
                    <p className="line-clamp-1 px-2.5 pb-2 pt-0.5 text-[10px] text-muted-foreground/70">
                      {r.sub}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          </>
        )}

        {/* GRAIL 2 — fresh official-channel full movies */}
        {live.length > 0 && (
          <>
            <p className="mb-3 mt-8 text-center text-[11px] font-bold uppercase tracking-[0.25em] text-cyan-300/80">
              fresh official drops — full movies, free
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {live.map((r) => (
                <button
                  key={r.videoId}
                  type="button"
                  onClick={() =>
                    setPlaying({
                      src: `https://www.youtube-nocookie.com/embed/${r.videoId}?autoplay=1&rel=0`,
                      title: r.title,
                    })
                  }
                  className="group overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.03] text-left transition-all hover:border-cyan-400/40"
                >
                  <div className="relative aspect-video overflow-hidden bg-black">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={r.thumb}
                      alt={`${r.title} cover`}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                    <span className="absolute bottom-1.5 left-2 max-w-[85%] truncate rounded bg-cyan-500/80 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
                      official drop
                    </span>
                    <span className="absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      <span className="grid h-11 w-11 place-items-center rounded-full bg-cyan-500/90 text-white shadow-lg">
                        <Zap className="h-5 w-5" />
                      </span>
                    </span>
                  </div>
                  <p className="line-clamp-2 px-2.5 pt-2 text-[11.5px] font-semibold leading-tight text-foreground/90">
                    {r.title}
                  </p>
                  <p className="line-clamp-1 px-2.5 pb-2 pt-0.5 text-[10px] text-muted-foreground/70">
                    {r.author}
                  </p>
                </button>
              ))}
            </div>
          </>
        )}

        {/* GRAIL 3 — new titles: trailer + the map */}
        {trail && (trail.trailer || trail.where) && (
          <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-amber-400/25 bg-amber-500/[0.06] p-4 sm:p-5">
            <p className="mb-3 text-center text-[11px] font-bold uppercase tracking-[0.25em] text-amber-300/90">
              new wish — different treasure chest
            </p>
            {trail.trailer && (
              <button
                type="button"
                onClick={() =>
                  setPlaying({
                    src: `https://www.youtube-nocookie.com/embed/${trail.trailer!.videoId}?autoplay=1&rel=0`,
                    title: trail.trailer!.title,
                  })
                }
                className="group mb-4 block w-full overflow-hidden rounded-xl border border-white/[0.08] bg-black text-left"
              >
                <div className="relative aspect-video overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={trail.trailer.thumb}
                    alt={`${trail.trailer.title} trailer`}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                  <span className="absolute inset-0 grid place-items-center">
                    <span className="grid h-14 w-14 place-items-center rounded-full bg-amber-500/90 text-black shadow-xl">
                      <Zap className="h-6 w-6" />
                    </span>
                  </span>
                  <span className="absolute bottom-2 left-3 rounded bg-amber-500/85 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-black">
                    official trailer
                  </span>
                </div>
                <p className="line-clamp-1 px-3 py-2.5 text-xs font-semibold text-foreground/90">
                  {trail.trailer.title}
                  <span className="ml-1 font-normal text-muted-foreground/70">
                    · {trail.trailer.author}
                  </span>
                </p>
              </button>
            )}
            <a
              href={trail.where}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-2.5 text-xs font-bold text-black transition-all hover:opacity-90"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Where “{payload?.query}” streams — the genie&rsquo;s map
            </a>
          </div>
        )}
      </div>
      <BottomNav />
    </main>
  );
}

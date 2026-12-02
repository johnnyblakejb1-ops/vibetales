"use client";

// ============================================================
// DOWNLOAD VAULT door — paid offline downloads of the classics
// vault (real public-domain MP4 files we hold).
// · Pass active → the file downloads straight away
// · No pass → the pass sheet: MoMo number → WhatsApp the
//   transaction ID → paste the code Blake sends back
// Same economy as premium unlocks: Mobile Money + code.
// ============================================================
import { useCallback, useEffect, useState } from "react";
import {
  Check,
  Copy,
  Download,
  KeyRound,
  MessageCircle,
  ShieldCheck,
  X,
} from "lucide-react";
import { site } from "@/config/site";
import {
  deviceId,
  serverPassActive,
  storePass,
  storedPass,
} from "@/lib/download-pass";
import type { Movie } from "@/lib/movies";

const fmtDate = (ms: number) =>
  new Date(ms).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export function DownloadButton({ movie }: { movie: Movie }) {
  const [passExp, setPassExp] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [code, setCode] = useState("");
  const [redeeming, setRedeeming] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // instant local check, then confirm with the server
    const local = storedPass();
    setPassExp(local ? local.exp : null);
    serverPassActive().then(({ active, exp }) => {
      setPassExp(active ? exp : null);
      setChecked(true);
    });
  }, []);

  const pullFile = useCallback(() => {
    const local = storedPass();
    if (!local) return;
    window.location.assign(
      `/api/download/file/${movie.slug}?t=${encodeURIComponent(local.token)}&d=${encodeURIComponent(deviceId())}`,
    );
  }, [movie.slug]);

  const tryDownload = useCallback(() => {
    if (storedPass()) pullFile();
    else setSheet(true);
  }, [pullFile]);

  async function redeem() {
    if (!code.trim() || redeeming) return;
    setRedeeming(true);
    setError("");
    try {
      const res = await fetch("/api/download/redeem", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code: code.trim(), deviceId: deviceId() }),
      });
      const j = (await res.json()) as {
        ok: boolean;
        token?: string;
        exp?: number;
        error?: string;
      };
      if (j.ok && j.token && j.exp) {
        storePass(j.token, j.exp);
        setPassExp(j.exp);
        setSheet(false);
        setCode("");
        pullFile();
      } else {
        setError(j.error || "That code didn't work.");
      }
    } catch {
      setError("Network hiccup — try again.");
    } finally {
      setRedeeming(false);
    }
  }

  const waText = encodeURIComponent(
    `Hi! I just sent ${site.downloads.price} ${site.downloads.currency} to ${site.momo.number} for a VibeTales Download Pass. Transaction ID: `,
  );

  return (
    <>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          onClick={tryDownload}
          className="flex h-10 items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 text-sm font-bold text-white shadow-lg transition-all hover:opacity-90 active:scale-[0.98]"
        >
          <Download className="h-4 w-4" />
          Download · keep offline
        </button>
        {passExp != null && (
          <span className="flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-bold text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Pass active until {fmtDate(passExp)}
          </span>
        )}
        {checked && passExp == null && (
          <span className="text-[11px] text-muted-foreground">
            One pass unlocks every classic — {site.downloads.price}{" "}
            {site.downloads.currency} / {site.downloads.days} days
          </span>
        )}
      </div>

      {sheet && (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center"
          onClick={() => setSheet(false)}
          role="presentation"
        >
          <div
            className="max-h-[88dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-white/10 bg-[oklch(0.16_0.02_300/98%)] p-5 shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Download pass"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-extrabold">
                  Download Pass
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {site.downloads.price} {site.downloads.currency} ·{" "}
                  {site.downloads.days} days · unlimited classics downloads
                </p>
              </div>
              <button
                onClick={() => setSheet(false)}
                className="rounded-full border border-white/15 p-1.5 text-muted-foreground hover:text-foreground"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ol className="space-y-3 text-sm">
              <li className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                <p className="font-bold text-violet-300">
                  1 · Send {site.downloads.price} {site.downloads.currency} to
                </p>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-base font-bold tracking-wider text-white">
                      {site.momo.number}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {site.momo.name} · MTN MoMo
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard
                        ?.writeText(site.momo.number.replace(/\s/g, ""))
                        .catch(() => {});
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1600);
                    }}
                    className="flex items-center gap-1.5 rounded-full border border-violet-400/40 bg-violet-500/10 px-3 py-1.5 text-[11px] font-bold text-violet-200 hover:bg-violet-500/20"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
              </li>

              <li className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                <p className="font-bold text-violet-300">
                  2 · WhatsApp the transaction ID
                </p>
                <a
                  href={`https://wa.me/${site.whatsapp}?text=${waText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 flex h-9 items-center justify-center gap-2 rounded-full bg-emerald-600 px-4 text-xs font-bold text-white hover:bg-emerald-500"
                >
                  <MessageCircle className="h-4 w-4" />
                  Open WhatsApp chat
                </a>
              </li>

              <li className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                <p className="font-bold text-violet-300">
                  3 · Paste the pass code they send back
                </p>
                <div className="mt-2 flex gap-2">
                  <input
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="DL-XXXX-XXXX"
                    className="flex-1 rounded-full border border-white/15 bg-black/40 px-4 py-2.5 font-mono text-sm tracking-widest text-white placeholder:text-muted-foreground/50 focus:border-violet-400/60 focus:outline-none"
                    aria-label="Download pass code"
                  />
                  <button
                    onClick={redeem}
                    disabled={redeeming || !code.trim()}
                    className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 text-xs font-bold text-white disabled:opacity-50"
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    {redeeming ? "Checking…" : "Unlock"}
                  </button>
                </div>
                {error && <p className="mt-2 text-xs text-red-300">{error}</p>}
              </li>
            </ol>

            <p className="mt-3 text-[10.5px] leading-relaxed text-muted-foreground/70">
              The pass stays on this device and covers every classic in the
              vault until {site.downloads.days} days after redemption. If a film
              opens in a player instead of saving, use your browser&apos;s
              download option on the file.
            </p>
          </div>
        </div>
      )}
    </>
  );
}

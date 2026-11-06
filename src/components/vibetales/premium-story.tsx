"use client";

// ============================================================
// Premium story unlock — the gate between the teaser and the
// full story. Readers pay 500 FCFA to the VibeTales MoMo number,
// send the proof on WhatsApp, receive a code, type it here.
// A valid code is remembered in this browser forever.
// ============================================================
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { site } from "@/config/site";
import { useVibe } from "@/lib/store";
import { MatureGate } from "./mature-gate";
import { CheckCircle2, Gem, Loader2, Lock, MessageCircle } from "lucide-react";

const CODE_KEY = "vt_premium_code";

export function PremiumStoryUnlock({
  id,
  title,
  author,
  mature = false,
}: {
  id: number;
  title: string;
  author: string;
  /** 18+ shelf — readers must confirm their age before the unlock screen. */
  mature?: boolean;
}) {
  const [code, setCode] = useState("");
  const [body, setBody] = useState<string | null>(null);
  const [status, setStatus] = useState<"locked" | "loading" | "error">("locked");
  const [error, setError] = useState("");
  const profile = useVibe((s) => s.profile);
  const matureOk = useVibe((s) => s.matureOk);

  async function tryCode(tryValue: string, silent = false) {
    if (!tryValue.trim()) return;
    if (!silent) setStatus("loading");
    try {
      const res = await fetch("/api/premium-story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          code: tryValue.trim(),
          ...(profile ? { username: profile.username, token: profile.token } : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        try {
          localStorage.setItem(CODE_KEY, tryValue.trim());
        } catch {
          // private mode — fine
        }
        setBody(data.body as string);
        setStatus("locked");
        setError("");
        return;
      }
      if (!silent) {
        setError(data.error || "Could not verify the code. Try again.");
        setStatus("error");
      }
    } catch {
      if (!silent) {
        setError("No internet connection. Try again.");
        setStatus("error");
      }
    }
  }

  // If this browser already paid before, open silently.
  useEffect(() => {
    let saved = "";
    try {
      saved = localStorage.getItem(CODE_KEY) ?? "";
    } catch {
      saved = "";
    }
    if (saved) void tryCode(saved, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // The Owner can unlock this story for a reader's ACCOUNT (Owner Room →
  // "Unlock for a reader"). Signed-in readers check silently on open.
  useEffect(() => {
    if (!profile) return;
    let alive = true;
    (async () => {
      try {
        const res = await fetch("/api/premium-story", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, username: profile.username, token: profile.token }),
        });
        const data = await res.json().catch(() => ({}));
        if (alive && res.ok && data.ok) setBody(data.body as string);
      } catch {
        // offline — the code entry still works
      }
    })();
    return () => {
      alive = false;
    };
  }, [id, profile]);

  // 18+ gate — covers the whole screen until the reader confirms once.
  // IMPORTANT: this early-return must sit BELOW every hook above, so the
  // hook count never changes between renders (Rules of Hooks).
  if (mature && !matureOk) {
    return <MatureGate onDecline={() => window.history.back()} />;
  }

  if (body !== null) {
    return (
      <div className="mt-6 space-y-4">
        <p className="flex items-center gap-2 text-xs font-medium text-emerald-500">
          <CheckCircle2 className="h-4 w-4" /> Unlocked — thank you for supporting {author}!
        </p>
        <p className="whitespace-pre-line font-serif text-[15.5px] leading-7 text-foreground/90">
          {body}
        </p>
      </div>
    );
  }

  const waText = encodeURIComponent(
    `Hi VibeTales! I want to read "${title}" on the Premium shelf. I am sending ${site.momo.price} ${site.momo.currency} to ${site.momo.number} (${site.momo.name}) now.${profile ? ` My reader name is @${profile.username}.` : ""} Transaction ID:`,
  );

  return (
    <div className="mt-6 space-y-5">
      {/* payment steps */}
      <div className="relative overflow-hidden rounded-2xl border border-purple-500/30 bg-gradient-to-b from-purple-500/10 to-transparent p-6">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-background/70 to-transparent" />
        <div className="mx-auto mt-2 flex h-12 w-12 items-center justify-center rounded-full bg-purple-500/15">
          <Lock className="h-5 w-5 text-purple-400" />
        </div>
        <p className="mt-3 text-center text-sm font-semibold">
          The rest of this story is locked
        </p>
        <p className="mt-1 text-center text-sm text-muted-foreground">
          One-time payment of {site.momo.price} {site.momo.currency} — read on any device, forever.
        </p>

        <ol className="mx-auto mt-5 max-w-md space-y-3 text-sm">
          <li className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-xs font-bold text-amber-500">
              1
            </span>
            <span>
              Send{" "}
              <strong>
                {site.momo.price} {site.momo.currency}
              </strong>{" "}
              to MTN MoMo <strong>{site.momo.number}</strong> (account: {site.momo.name}).
            </span>
          </li>
          <li className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-xs font-bold text-amber-500">
              2
            </span>
            <span>
              Send the proof on WhatsApp{profile ? (
                <> — your name <strong>@{profile.username}</strong> is already in the message</>
              ) : (
                <> — we reply with your code, usually within minutes</>
              )}
              .
            </span>
          </li>
          <li className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-xs font-bold text-amber-500">
              3
            </span>
            <span>Type the code below. This browser stays unlocked forever.</span>
          </li>
        </ol>

        <div className="mt-5 text-center">
          <a
            href={`https://wa.me/${site.whatsapp}?text=${waText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-emerald-500"
          >
            <MessageCircle className="h-4 w-4" /> I&apos;ve paid — get my code on WhatsApp
          </a>
        </div>
      </div>

      {/* code entry */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void tryCode(code);
        }}
        className="mx-auto flex max-w-md items-end gap-2"
      >
        <div className="flex-1 space-y-1.5">
          <label htmlFor={`code-${id}`} className="text-xs font-medium text-muted-foreground">
            Already have a code? Enter it here
          </label>
          <Input
            id={`code-${id}`}
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="e.g. VIBE-PAID-01"
            autoCapitalize="characters"
            className="font-mono"
          />
        </div>
        <Button
          type="submit"
          disabled={!code.trim() || status === "loading"}
          className="bg-gradient-to-r from-purple-600 to-rose-600 font-semibold text-white hover:from-purple-500 hover:to-rose-500"
        >
          {status === "loading" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Gem className="mr-1 h-4 w-4" />}
          Unlock
        </Button>
      </form>
      {status === "error" && error && <p className="text-center text-sm text-destructive">{error}</p>}
    </div>
  );
}

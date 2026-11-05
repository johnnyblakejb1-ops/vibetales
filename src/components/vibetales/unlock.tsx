"use client";

import { useEffect, useState } from "react";
import { useVibe, allUnlocked } from "@/lib/store";
import { getSeries } from "@/content";
import { site } from "@/config/site";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Copy,
  Gem,
  Loader2,
  ArrowLeft,
  ArrowRight,
  MessageCircle,
  CheckCircle2,
  RefreshCw,
  UserPlus,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useEpisodeSync } from "@/lib/episodes";

export function UnlockView() {
  const navigate = useVibe((s) => s.navigate);
  const device = useVibe((s) => s.unlocked);
  const account = useVibe((s) => s.serverUnlocked);
  const profile = useVibe((s) => s.profile);
  const setAuthOpen = useVibe((s) => s.setAuthOpen);
  const refreshMyUnlocks = useVibe((s) => s.refreshMyUnlocks);
  const pendingUnlock = useVibe((s) => s.pendingUnlock);
  const setPendingUnlock = useVibe((s) => s.setPendingUnlock);
  const { toast } = useToast();
  useEpisodeSync();

  const [txId, setTxId] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(false);

  const pendingSeries = pendingUnlock ? getSeries(pendingUnlock.id) : undefined;
  const open = allUnlocked(device, account, pendingUnlock?.id ?? "");
  const everything = device.includes("*") || account.includes("*");

  // Send the reader straight back to the episode they were reading.
  function continueReading() {
    if (!pendingUnlock) return;
    const target = { ...pendingUnlock };
    setPendingUnlock(null);
    navigate({ name: "reader", id: target.id, ep: target.ep });
  }

  function sendOnWhatsApp() {
    const text = [
      "Hi VibeTales! I just paid for premium via MTN MoMo.",
      profile ? `My reader name is @${profile.username}.` : "",
      txId.trim() ? `Transaction ID: ${txId.trim()}` : "",
      pendingSeries ? `I want to unlock: ${pendingSeries.title}.` : "",
      "Please unlock my account.",
    ]
      .filter(Boolean)
      .join("\n");
    const url = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    toast({
      title: "Opening WhatsApp…",
      description: "Press send — we confirm your payment and open the story on your account.",
    });
  }

  async function checkNow() {
    setChecking(true);
    try {
      const ids = await refreshMyUnlocks();
      const got = ids.includes("*") || (pendingUnlock ? ids.includes(pendingUnlock.id) : ids.length > 0);
      toast(
        got
          ? { title: "Unlocked!", description: "Your account is open — continue reading below." }
          : { title: "Not unlocked yet", description: "We confirm payments on WhatsApp. Try again in a few minutes." },
      );
    } finally {
      setChecking(false);
    }
  }

  async function redeemCode() {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    if (!profile) {
      toast({
        title: "Join free first",
        description: "The code is saved on YOUR account, so the unlock follows you to every phone.",
      });
      setAuthOpen(true);
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/unlocks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "redeem", username: profile.username, token: profile.token, code: clean }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        await refreshMyUnlocks();
        setCode("");
        toast({ title: "Everything unlocked!", description: "Enjoy the full stories — on any phone you sign in on." });
      } else {
        toast({
          title: data.error || "Invalid code",
          description: data.needAuth ? "Join free first — the code is saved to your name." : "Check the code we sent you on WhatsApp and retry.",
          variant: "destructive",
        });
      }
    } catch {
      toast({ title: "No internet connection. Try again.", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  }

  async function copyNumber() {
    await navigator.clipboard.writeText(site.momo.number);
    toast({ title: "Number copied", description: "Send the MTN MoMo payment now." });
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <button
        onClick={() => navigate({ name: "home" })}
        className="flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <div className="relative overflow-hidden rounded-3xl border border-amber-500/20 bg-white/[0.02] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-14 -top-20 h-52 w-52 rounded-full bg-[radial-gradient(circle,oklch(0.83_0.16_85/0.35),transparent_65%)] blur-3xl" />
        <div className="relative flex items-center gap-3">
        <div className="btn-gold flex h-12 w-12 items-center justify-center rounded-2xl">
          <Gem className="h-6 w-6" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-extrabold sm:text-3xl"><span className="grad-text-gold">Premium</span> unlocks</h1>
          <p className="text-sm text-muted-foreground">
            {everything
              ? "Everything is unlocked on your account. Enjoy."
              : profile
                ? `Signed in as @${profile.username} · ${account.filter((u) => u !== "*" && !u.startsWith("story:")).length} stor${account.length === 1 ? "y" : "ies"} unlocked for you`
                : "Pay once — the whole story opens on YOUR account, on every phone."}
          </p>
        </div>
        </div>
      </div>

      {pendingUnlock && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/[0.08] p-4">
          <p className="text-sm font-semibold">
            You were reading: {pendingSeries?.title ?? "a story"} — Episode {pendingUnlock.ep}
          </p>
          {open ? (
            <Button onClick={continueReading} className="mt-3 w-full btn-gold font-bold text-[#241604]">
              Continue reading <ArrowRight className="ml-1.5 h-4 w-4" />
            </Button>
          ) : (
            <p className="mt-1 text-xs text-muted-foreground">
              Unlock below, then this button takes you straight back to your episode.
            </p>
          )}
        </div>
      )}

      {profile && (
        <Button variant="outline" onClick={checkNow} disabled={checking} className="w-full">
          {checking ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-1.5 h-4 w-4" />}
          I&apos;ve paid — check my account now
        </Button>
      )}

      <Tabs defaultValue="momo">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="momo">1. Pay MoMo</TabsTrigger>
          <TabsTrigger value="code">2. Unlock</TabsTrigger>
        </TabsList>

        <TabsContent value="momo" className="mt-4 space-y-4">
          <div className="rounded-xl border border-border/60 bg-card p-5">
            <p className="text-sm leading-relaxed text-muted-foreground">
              Send <span className="font-semibold text-foreground">{site.momo.price} {site.momo.currency}</span> to the
              number below (MTN MoMo). In the message, write{" "}
              <span className="font-semibold text-foreground">VIBE</span>. Then tell us on WhatsApp — we open the
              story on your account and you keep reading exactly where you stopped.
            </p>
            <div className="mt-4 flex items-center justify-between rounded-lg border border-amber-500/30 bg-amber-500/[0.06] px-4 py-3">
              <div>
                <p className="text-xl font-bold tracking-wide text-amber-500">{site.momo.number}</p>
                <p className="text-xs text-muted-foreground">{site.momo.name}</p>
              </div>
              <Button variant="outline" size="sm" onClick={copyNumber}>
                <Copy className="mr-1 h-3.5 w-3.5" /> Copy
              </Button>
            </div>
            {!profile && (
              <div className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/[0.06] p-3">
                <p className="text-xs text-muted-foreground">
                  Tip: <span className="font-semibold text-foreground">Join free</span> before paying — your @name
                  is how we find you, and the unlock follows you onto every phone you sign in on.
                </p>
                <Button onClick={() => setAuthOpen(true)} size="sm" className="mt-2 btn-gold font-bold text-[#241604]">
                  <UserPlus className="mr-1.5 h-3.5 w-3.5" /> Join free
                </Button>
              </div>
            )}
            <Button
              onClick={sendOnWhatsApp}
              className="mt-4 w-full bg-emerald-600 font-semibold text-white hover:bg-emerald-500"
            >
              <MessageCircle className="mr-1.5 h-4 w-4" /> Send proof on WhatsApp
            </Button>
            <p className="mt-3 flex items-start gap-1.5 text-xs text-muted-foreground">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
              We usually confirm within a few minutes. Then press &quot;check my account now&quot;.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="code" className="mt-4 space-y-4">
          <div className="rounded-xl border border-border/60 bg-card p-5">
            <label htmlFor="code" className="text-sm font-medium">
              Enter unlock code
            </label>
            <p className="mt-1 text-xs text-muted-foreground">
              The code we sent you after payment confirmation. It unlocks on your account — sign in first so no
              code is ever lost.
            </p>
            <Input
              id="code"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="VIBE-XXXX"
              className="mt-2 font-mono uppercase"
              autoCapitalize="characters"
            />
            <Button
              onClick={redeemCode}
              disabled={busy || !code.trim()}
              className="mt-3 w-full btn-gold font-bold text-[#241604]"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Unlock on my account"}
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

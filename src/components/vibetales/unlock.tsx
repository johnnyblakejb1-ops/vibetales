"use client";

import { useState } from "react";
import { useVibe } from "@/lib/store";
import { site } from "@/config/site";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Copy, Gem, Loader2, ArrowLeft, MessageCircle, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function UnlockView() {
  const navigate = useVibe((s) => s.navigate);
  const unlocked = useVibe((s) => s.unlocked);
  const unlockSeries = useVibe((s) => s.unlockSeries);
  const { toast } = useToast();

  const [txId, setTxId] = useState("");
  const [code, setCode] = useState("");
  const [unlocking, setUnlocking] = useState(false);

  // Open WhatsApp with the transaction ID pre-filled so the reader
  // just presses send. The owner confirms the MoMo payment and replies
  // with an unlock code.
  function sendOnWhatsApp() {
    const text = [
      "Hi VibeTales! I just paid for premium via MTN MoMo.",
      txId.trim() ? `Transaction ID: ${txId.trim()}` : "",
      "Please send me my unlock code.",
    ]
      .filter(Boolean)
      .join("\n");
    const url = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    toast({
      title: "Opening WhatsApp…",
      description: "Press send, then we confirm your payment and reply with a code.",
    });
  }

  function redeemCode() {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setUnlocking(true);
    // Small delay so the button state feels responsive.
    setTimeout(() => {
      const valid = site.unlockCodes.map((c) => c.trim().toUpperCase());
      if (valid.includes(clean)) {
        unlockSeries(null); // null = unlock every premium series
        toast({ title: "Series unlocked!", description: "Enjoy the full story." });
        navigate({ name: "list", category: "DRAMA" });
      } else {
        toast({
          title: "Invalid code",
          description: "Check the code we sent you on WhatsApp and retry.",
          variant: "destructive",
        });
      }
      setUnlocking(false);
    }, 400);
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

      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-rose-600">
          <Gem className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Premium unlocks</h1>
          <p className="text-sm text-muted-foreground">
            {unlocked.includes("*")
              ? "Everything is unlocked. Enjoy."
              : `You have ${unlocked.filter((u) => u !== "*").length} series unlocked.`}
          </p>
        </div>
      </div>

      <Tabs defaultValue="momo">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="momo">1. Pay MoMo</TabsTrigger>
          <TabsTrigger value="proof">2. Send proof</TabsTrigger>
          <TabsTrigger value="code">3. Code</TabsTrigger>
        </TabsList>

        <TabsContent value="momo" className="mt-4 space-y-4">
          <div className="rounded-xl border border-border/60 bg-card p-5">
            <p className="text-sm leading-relaxed text-muted-foreground">
              Send <span className="font-semibold text-foreground">{site.momo.price} {site.momo.currency}</span> to the
              number below (MTN MoMo). In the message, write{" "}
              <span className="font-semibold text-foreground">VIBE</span>. Then send us your transaction ID in the next
              tab.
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
            <p className="mt-3 text-xs text-muted-foreground">
              After we confirm your payment on WhatsApp, you receive an unlock code right in the chat.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="proof" className="mt-4 space-y-4">
          <div className="rounded-xl border border-border/60 bg-card p-5">
            <label htmlFor="txid" className="text-sm font-medium">
              MoMo transaction ID <span className="text-muted-foreground">(optional)</span>
            </label>
            <p className="mt-1 text-xs text-muted-foreground">
              Paste the 10-15 character code from your payment confirmation SMS — we add it to your WhatsApp message
              automatically.
            </p>
            <Input
              id="txid"
              value={txId}
              onChange={(e) => setTxId(e.target.value)}
              placeholder="e.g. MP260915.1423.A12345"
              className="mt-2 font-mono"
            />
            <Button
              onClick={sendOnWhatsApp}
              className="mt-3 w-full bg-amber-500 font-semibold text-black hover:bg-amber-400"
            >
              <MessageCircle className="mr-1.5 h-4 w-4" /> Send on WhatsApp
            </Button>
            <p className="mt-3 flex items-start gap-1.5 text-xs text-muted-foreground">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
              We usually reply within a few minutes with your personal unlock code.
            </p>
          </div>
        </TabsContent>

        <TabsContent value="code" className="mt-4 space-y-4">
          <div className="rounded-xl border border-border/60 bg-card p-5">
            <label htmlFor="code" className="text-sm font-medium">
              Enter unlock code
            </label>
            <p className="mt-1 text-xs text-muted-foreground">
              The code we sent you after payment confirmation.
            </p>
            <Input
              id="code"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="VIBE-XXXX"
              className="mt-2 font-mono uppercase"
            />
            <Button
              onClick={redeemCode}
              disabled={unlocking || !code.trim()}
              className="mt-3 w-full bg-amber-500 font-semibold text-black hover:bg-amber-400"
            >
              {unlocking ? <Loader2 className="h-4 w-4 animate-spin" /> : "Unlock all premium series"}
            </Button>
            {site.unlockCodes.includes(site.demoCode) && (
              <p className="mt-3 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
                Demo code for testing: <span className="font-mono font-semibold text-foreground">{site.demoCode}</span>
              </p>
            )}
          </div>
        </TabsContent>
      </Tabs>

      <div className="rounded-xl border border-border/60 bg-card p-4">
        <p className="text-xs leading-relaxed text-muted-foreground">
          <span className="font-semibold text-foreground">Owner note:</span> when a reader&apos;s payment lands in your
          MoMo, reply to them on WhatsApp with one of the codes from <span className="font-mono">src/config/site.ts</span>.
          Their unlock then lives in their own browser — no server needed.
        </p>
      </div>
    </div>
  );
}

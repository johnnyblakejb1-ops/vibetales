"use client";

// ============================================================
// Broadcast — send a push notification to every subscribed device
// (readers who tapped "Turn on alerts"). Uses the two VAPID keys
// saved in Vercel environment variables.
// ============================================================
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, BellRing } from "lucide-react";
import { Panel, FieldLabel } from "./panel";

export function BroadcastCard({ password }: { password: string }) {
  const [title, setTitle] = useState("VibeTales");
  const [message, setMessage] = useState("");
  const [url, setUrl] = useState("/");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");

  async function send() {
    if (busy || !message.trim()) return;
    setBusy(true);
    setResult("");
    try {
      const res = await fetch("/api/admin/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, title, body: message, url }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setResult(
          data.sent > 0
            ? `Sent to ${data.sent} device${data.sent === 1 ? "" : "s"}${data.dead ? ` · ${data.dead} removed` : ""}.`
            : data.note || "No subscribed devices yet — readers need to tap \"Turn on alerts\" first.",
        );
        setMessage("");
      } else {
        setResult(data.error || "Broadcast failed.");
      }
    } catch {
      setResult("No internet connection. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Panel
      icon={<BellRing className="h-4.5 w-4.5" />}
      tone="cyan"
      title="Notify your readers"
      sub="Pings everyone who tapped “Turn on alerts”. Great for “New episode is live!” moments."
    >
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <FieldLabel htmlFor="nt-title">Title</FieldLabel>
          <Input
            id="nt-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="VibeTales"
            maxLength={60}
          />
        </div>
        <div className="space-y-1.5">
          <FieldLabel htmlFor="nt-url">Open which page?</FieldLabel>
          <select
            id="nt-url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="/" className="bg-popover">Home</option>
            <option value="/series" className="bg-popover">Drama Series (movies)</option>
            <option value="/community" className="bg-popover">Community stories</option>
            <option value="/premium-stories" className="bg-popover">Premium shelf</option>
            <option value="/write" className="bg-popover">Write page</option>
          </select>
        </div>
      </div>
      <div className="mt-3 space-y-1.5">
        <FieldLabel htmlFor="nt-body">Message</FieldLabel>
        <Input
          id="nt-body"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="New episode of Buea Nights is live — go watch!"
          maxLength={220}
        />
      </div>
      {result && <p className="mt-2 text-xs text-cyan-300/90">{result}</p>}
      <Button
        onClick={send}
        disabled={busy || !message.trim()}
        className="mt-4 w-full rounded-xl bg-cyan-500 font-bold text-[oklch(0.16_0.04_230)] hover:bg-cyan-400"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <BellRing className="mr-1.5 h-4 w-4" />}
        Send notification
      </Button>
    </Panel>
  );
}

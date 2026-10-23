"use client";

// ============================================================
// PushNotifications — the friendly "turn on alerts" banner.
// Appears once, stays quiet if dismissed or already granted.
// iOS note: notifications only work after the app is installed
// (Share → Add to Home Screen) on iOS 16.4+.
// ============================================================
import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Bell, BellRing, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useVibe } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";

const ASKED_KEY = "vt_push_asked";

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const buffer = new ArrayBuffer(raw.length);
  const output = new Uint8Array(buffer);
  for (let i = 0; i < raw.length; i += 1) output[i] = raw.charCodeAt(i);
  return output;
}

function isIos(): boolean {
  return (
    typeof navigator !== "undefined" &&
    (/iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1))
  );
}

function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

export function PushNotifications() {
  const pathname = usePathname();
  const profile = useVibe((s) => s.profile);
  const [show, setShow] = useState(false);
  const [iosHelp, setIosHelp] = useState(false);
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Never inside the Owner Room; never before the service worker exists.
    if (pathname?.startsWith("/admin")) return;
    if (typeof window === "undefined" || !("serviceWorker" in navigator) || !("Notification" in window)) {
      return;
    }
    let asked = false;
    try {
      asked = localStorage.getItem(ASKED_KEY) === "1";
    } catch {
      asked = false;
    }
    if (asked) return;
    if (Notification.permission !== "default") return;

    const t = setTimeout(() => {
      if (isIos() && !isStandalone()) {
        setIosHelp(true);
      } else {
        setShow(true);
      }
    }, 7000);
    return () => clearTimeout(t);
  }, [pathname]);

  const dismiss = useCallback(() => {
    setShow(false);
    setIosHelp(false);
    try {
      localStorage.setItem(ASKED_KEY, "1");
    } catch {
      // private mode
    }
  }, []);

  async function enable() {
    setBusy(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        dismiss();
        return;
      }
      const reg = await navigator.serviceWorker.ready;
      const keyRes = await fetch("/api/push/public-key");
      const keyData = await keyRes.json().catch(() => ({}));
      if (!keyData.ok || !keyData.publicKey) {
        toast({ title: "Alerts are being switched on", description: "Check back a little later." });
        dismiss();
        return;
      }
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(keyData.publicKey) as BufferSource,
      });
      await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subscription: sub.toJSON(),
          username: profile?.username ?? null,
        }),
      });
      toast({
        title: "You're on the list!",
        description: "We'll ping you when new stories and movies land.",
      });
      dismiss();
    } catch {
      toast({ title: "Couldn't turn on alerts", description: "Try again from a different browser." });
      dismiss();
    } finally {
      setBusy(false);
    }
  }

  if (!show && !iosHelp) return null;

  return (
    <div className="fixed inset-x-0 bottom-20 z-50 px-4 md:bottom-6 md:right-6 md:left-auto md:max-w-sm">
      <div className="rounded-2xl border border-amber-500/40 bg-card/95 p-4 shadow-xl backdrop-blur">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-rose-600">
            <BellRing className="h-5 w-5 text-white" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold">
              {iosHelp ? "Want alerts on iPhone?" : "Never miss a new drop"}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              {iosHelp
                ? "Install the app first: tap Share, then Add to Home Screen. After that, alerts work."
                : "Get a ping when new stories, movies and episodes land."}
            </p>
          </div>
          <button
            onClick={dismiss}
            className="shrink-0 rounded-full p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {!iosHelp && (
          <Button
            onClick={enable}
            disabled={busy}
            className="mt-3 w-full bg-amber-500 font-semibold text-black hover:bg-amber-400"
          >
            <Bell className="mr-2 h-4 w-4" />
            {busy ? "Switching on…" : "Turn on alerts"}
          </Button>
        )}
      </div>
    </div>
  );
}

"use client";

import { useEffect } from "react";

/** Registers the service worker so the site can be installed as an app. */
export function PwaRegister() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;
    // Register after first paint so it never slows the page down.
    const t = setTimeout(() => {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }, 1500);
    return () => clearTimeout(t);
  }, []);
  return null;
}

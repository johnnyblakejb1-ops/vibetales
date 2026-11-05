"use client";

// ============================================================
// useOwnerRoom — the single data layer of the Owner Room.
// One hook owns the whole admin session:
//   · password gate + "remember me" on this device
//   · the submission list + every decision on it
//   · the live-dramas counter for the Overview
// Pages and tabs consume ONE object instead of seven props.
// ============================================================
import { useCallback, useEffect, useRef, useState } from "react";
import type { DecideAction, DramaRowUi, Submission } from "./types";

/** localStorage key that remembers the owner on this device. */
export const OWNER_STORAGE_KEY = "vt_owner_password";

function readSavedPassword(): string {
  try {
    return localStorage.getItem(OWNER_STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

export type OwnerRoom = ReturnType<typeof useOwnerRoom>;

export function useOwnerRoom() {
  const [password, setPassword] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [items, setItems] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [liveDramas, setLiveDramas] = useState<number | null>(null);

  /* ---------- sign in / refresh ---------- */
  const load = useCallback(async (pw: string) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pw }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setItems(data.submissions || []);
        setLoggedIn(true);
        setPassword(pw);
        try {
          localStorage.setItem(OWNER_STORAGE_KEY, pw);
        } catch {
          // private mode — the room just won't remember you
        }
      } else {
        setError(data.error || "Wrong password. Try again.");
      }
    } catch {
      setError("No internet connection. Try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  /* ---------- try the saved password once on open ---------- */
  const tried = useRef(false);
  useEffect(() => {
    if (tried.current) return;
    tried.current = true;
    const saved = readSavedPassword();
    if (saved) void load(saved);
  }, [load]);

  /* ---------- a decision on a submission ---------- */
  const decide = useCallback(
    async (id: number, action: DecideAction) => {
      setBusyId(id);
      try {
        const res = await fetch("/api/admin/decide", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password, id, action }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.ok) {
          setItems((prev) =>
            action === "delete"
              ? prev.filter((it) => it.id !== id)
              : prev.map((it) => (it.id === id ? { ...it, status: data.status } : it)),
          );
        } else {
          setError(data.error || "That action failed. Try again.");
        }
      } catch {
        setError("No internet connection. Try again.");
      } finally {
        setBusyId(null);
      }
    },
    [password],
  );

  /* ---------- lock the room ---------- */
  const lock = useCallback(() => {
    try {
      localStorage.removeItem(OWNER_STORAGE_KEY);
    } catch {
      // ignore
    }
    setLoggedIn(false);
    setPassword("");
    setItems([]);
    setLiveDramas(null);
  }, []);

  /* ---------- Overview stat: how many dramas are playing ---------- */
  useEffect(() => {
    if (!loggedIn) return;
    let alive = true;
    (async () => {
      try {
        const res = await fetch("/api/dramas/manage", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password, action: "list" }),
        });
        const d = await res.json().catch(() => ({}));
        if (alive && res.ok && d.ok) {
          setLiveDramas(((d.dramas || []) as DramaRowUi[]).filter((r) => r.status === "live").length);
        }
      } catch {
        // offline — the stat just stays unknown
      }
    })();
    return () => {
      alive = false;
    };
  }, [loggedIn, password]);

  /* ---------- derived, so tabs never recompute ---------- */
  const pending = items.filter((it) => it.status === "pending");
  const decided = items.filter((it) => it.status !== "pending");

  return {
    // state
    password,
    loggedIn,
    items,
    pending,
    decided,
    loading,
    busyId,
    error,
    liveDramas,
    // actions
    setPassword,
    load,
    decide,
    lock,
  };
}

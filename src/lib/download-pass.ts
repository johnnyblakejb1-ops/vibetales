// ============================================================
// CLIENT-SIDE download-pass storage.
// The pass token lives in this device's localStorage — it never
// proves anything on its own; every real check happens on the
// server (HMAC-signed token + device match + expiry).
// ============================================================
const TOKEN_KEY = "vt_dl_pass_token";
const DEVICE_KEY = "vt_dl_device_id";
const EXP_KEY = "vt_dl_pass_exp";

export function deviceId(): string {
  if (typeof window === "undefined") return "";
  let id = window.localStorage.getItem(DEVICE_KEY);
  if (!id) {
    id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
    window.localStorage.setItem(DEVICE_KEY, id);
  }
  return id;
}

export function storedPass(): { token: string; exp: number } | null {
  if (typeof window === "undefined") return null;
  const token = window.localStorage.getItem(TOKEN_KEY);
  const expRaw = window.localStorage.getItem(EXP_KEY);
  if (!token || !expRaw) return null;
  const exp = Number(expRaw);
  if (!Number.isFinite(exp) || Date.now() > exp) {
    clearPass();
    return null;
  }
  return { token, exp };
}

export function storePass(token: string, exp: number) {
  window.localStorage.setItem(TOKEN_KEY, token);
  window.localStorage.setItem(EXP_KEY, String(exp));
}

export function clearPass() {
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(EXP_KEY);
}

/** Ask the server if this device's pass is genuinely active. */
export async function serverPassActive(): Promise<{ active: boolean; exp: number }> {
  const pass = storedPass();
  if (!pass) return { active: false, exp: 0 };
  try {
    const res = await fetch(
      `/api/download/status?t=${encodeURIComponent(pass.token)}&d=${encodeURIComponent(deviceId())}`,
    );
    const j = (await res.json()) as { active: boolean; exp?: number };
    return { active: Boolean(j.active), exp: j.exp ?? 0 };
  } catch {
    return { active: false, exp: 0 };
  }
}

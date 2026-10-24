// ============================================================
// SERVER-ONLY unlock codes.
// This file is never imported by a client component, so the codes
// can NOT be found in the page source by tech-savvy readers.
//
// After you confirm a reader's MoMo payment on WhatsApp you have two
// ways to unlock them:
//   1. Owner Room → "Unlock for a reader" → type their @name. (Best —
//      the unlock follows the reader onto every phone they sign in on.)
//   2. Send them a code from this list — they type it on the locked
//      episode and the server unlocks their account.
// Add or remove codes freely.
// ============================================================
export const UNLOCK_CODES: string[] = ["VIBE-PAID-01", "VIBE-PAID-02"];

export function codeIsValid(code: unknown): boolean {
  if (typeof code !== "string") return false;
  const clean = code.trim().toUpperCase();
  return clean.length > 0 && UNLOCK_CODES.includes(clean);
}

// ============================================================
// VibeTales site configuration — EDIT THIS FILE to go live.
// On GitHub: open this file, click the pencil icon, edit, save.
// The site redeploys automatically about 1 minute later.
// ============================================================

export const site = {
  name: "VibeTales",
  tagline: "Stories you can't stop reading",

  // ---- Mobile Money (premium unlocks) ----
  // Real MTN MoMo number — readers pay here. The account name below must
  // match the name MTN shows when readers send money, so they can verify.
  momo: {
    number: "652 991 492",
    name: "Prince Alorge", // name registered on the MoMo account
    price: 500, // FCFA per premium series unlock
    currency: "FCFA",
  },

  // ---- WhatsApp (manual MoMo confirmation) ----
  // Real WhatsApp number in international format (Cameroon +237, no "+",
  // no spaces). Readers tap a button and their MoMo transaction ID
  // arrives in your chat.
  whatsapp: "237671863756",

  // ---- Adsterra Direct Link (Smartlink) ----
  // Paste YOUR current Direct Link from beta.publishers.adsterra.com/links here.
  // It is always shown honestly labelled as "Sponsored".
  sponsorUrl: "https://asiafilm.org/4/bbfa1263015f3f2ddd4074094b42d54e",

  // ---- Download Pass (paid offline downloads) ----
  // Readers pay the MoMo number above for a Download Pass, then unlock
  // with the code you send them on WhatsApp. A pass allows unlimited
  // downloads of the whole Classics vault (real public-domain files we
  // hold) for `days` days. Change price/days freely — it goes live.
  downloads: {
    price: 500, // FCFA per Download Pass
    currency: "FCFA",
    days: 30, // pass validity in days
  },

  // ---- Unlock codes ----
  // Codes now live ONLY on the server (src/lib/codes.ts) — readers can
  // never see them in the page source. Edit that file to add/remove codes.
  // The main way readers get unlocked now: you tap "Unlock for a reader"
  // in the Owner Room after their MoMo payment — tied to their @name,
  // works on every device they sign in from.
};

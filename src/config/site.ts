// ============================================================
// VibeTales site configuration — EDIT THIS FILE to go live.
// On GitHub: open this file, click the pencil icon, edit, save.
// The site redeploys automatically about 1 minute later.
// ============================================================

export const site = {
  name: "VibeTales",
  tagline: "Stories you can't stop reading",

  // ---- Mobile Money (premium unlocks) ----
  // The account name below should MATCH the name MTN shows when readers
  // send money to your number, so they can verify before paying.
  momo: {
    number: "652 991 492",
    name: "VibeTales", // ← change to the name registered on your MoMo account
    price: 500, // FCFA per premium series unlock
    currency: "FCFA",
  },

  // ---- WhatsApp (manual MoMo confirmation) ----
  // Readers tap a button and their MoMo transaction ID arrives in your chat.
  whatsapp: "237671863756",

  // ---- Adsterra Direct Link (Smartlink) ----
  // Your Direct Link from beta.publishers.adsterra.com/links.
  // Always shown honestly labelled as "Sponsored".
  sponsorUrl: "https://asiafilm.org/4/bbfa1263015f3f2ddd4074094b42d54e",

  // ---- Ad slots ----
  // When you create banner/native units in your Adsterra dashboard, paste
  // the snippet into adsterraBannerCode / adsterraInlineCode below and the
  // real ads render automatically. Leave "" to show the labelled placeholder.
  adsterraBannerCode: "",
  adsterraInlineCode: "",

  // ---- Unlock codes ----
  // After you confirm a MoMo payment on WhatsApp, send the reader ONE code
  // from this list. Typing it unlocks ALL premium series in that reader's
  // browser. Add more codes freely (keep the quotes and commas exactly).
  // Testing code VIBE-DEMO has been REMOVED — keep it that way while live.
  unlockCodes: ["VIBE-PAID-01", "VIBE-PAID-02"],

  // Leave empty while the site is live. To test the premium flow yourself,
  // temporarily type a code in unlockCodes above and copy it here too.
  demoCode: "",
};

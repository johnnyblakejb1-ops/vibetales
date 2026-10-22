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
    name: "VibeTales", // name registered on the MoMo account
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

  // ---- Ad slots ----
  // AdSlot components render clearly-marked placeholders. When you create
  // banner/native units in your Adsterra dashboard, paste the <script>/<ins>
  // snippet into ADSTERRA_BANNER_CODE / ADSTERRA_INLINE_CODE below and the
  // real ads will render automatically.
  adsterraBannerCode: "", // e.g. `<script async="async" data-cfasync="false" src="//pl123456.profitableratecpm.com/..."></script>`
  adsterraInlineCode: "",

  // ---- Unlock codes ----
  // After you confirm a MoMo payment on WhatsApp, send the reader a code
  // from this list. Typing any code below unlocks ALL premium series.
  // Add or remove codes freely — each reader gets one code, so you know
  // roughly who paid. Codes cannot be "used twice" tracked, but the unlock
  // lives only in each reader's own browser.
  unlockCodes: ["VIBE-PAID-01", "VIBE-PAID-02"],

  // Demo code is switched OFF for launch (empty string = hidden and
  // inactive). If you ever need it for testing again, put "VIBE-DEMO"
  // back in unlockCodes above AND here.
  demoCode: "",
};

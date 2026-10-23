# VibeTales — Deploy Guide (GitHub + Vercel, free)

This folder contains your **complete, cleaned website source code**, ready to
deploy on free hosting that you fully control.

What was changed from the original build (for the curious):
- Removed the SQLite database (it cannot work on Vercel-style hosting). The
  site works 100% without it — all stories, jokes and pages are plain code.
- The premium flow is now: reader pays MoMo → sends transaction ID on
  WhatsApp → you reply with an unlock code → reader types the code in the
  site. No server database involved.
- Removed unused packages and sandbox leftovers. Nothing visual changed.

---

## BEFORE YOU SHARE THE SITE — 2 placeholders to fix

Open `src/config/site.ts` (or edit it later on GitHub) and replace:

1. `momo.number` → your real MTN MoMo number (it currently says `6XX XXX XXX`)
2. `whatsapp` → your WhatsApp number, international format, no "+" and no
   spaces — e.g. Cameroon number 6 7X XX XX XX becomes `23767XXXXXX`

While `VIBE-DEMO` is still in the `unlockCodes` list, anyone can unlock
premium for free. Remove it when you go live.

---

## STEP 1 — Create a GitHub account (free)

1. Go to https://github.com → **Sign up**
2. Username can be anything, e.g. `yourname-vibetales`
3. Verify your email

## STEP 2 — Upload the code (no software needed)

1. On GitHub, click the **+** (top right) → **New repository**
2. Name: `vibetales` · Select **Private** · click **Create repository**
3. On the new page click **"uploading an existing file"** link
4. Open this folder, select **ALL files and folders inside it** (not the
   folder itself) and drag them into the browser
   - Tip: make sure hidden files like `.gitignore` are included — on
     Windows/Mac enable "show hidden files" first
5. Wait for the upload to finish → click **Commit changes**

## STEP 3 — Deploy on Vercel (free, ~2 minutes)

1. Go to https://vercel.com → **Sign Up** → choose **Continue with GitHub**
2. Click **Add New… → Project**
3. Find `vibetales` in the list → **Import**
4. Change NOTHING in the settings — Vercel auto-detects Next.js
5. Click **Deploy** and wait ~2 minutes
6. 🎉 Your site is live at `https://vibetales.vercel.app`
   (you can rename the subdomain: Project → Settings → Domains)

## STEP 4 — Share it

Your permanent link is the Vercel URL from Step 3. It works worldwide,
with HTTPS, on phones and computers.

---

## HOW TO CONTROL IT FROM NOW ON

**Change any text, story, price, MoMo number, unlock code:**
1. Go to github.com → your `vibetales` repo
2. Navigate to the file (stories live in `src/`, site settings in
   `src/config/site.ts`)
3. Click the **pencil icon** → edit → **Commit changes**
4. Vercel redeploys automatically in ~1 minute. Done.

**Add a new story/series:** same idea — edit the content files in `src/`.
Ask your AI assistant to prepare the exact code snippet, then paste it on
GitHub like above.

**See visitors / uptime:** Vercel dashboard shows deployments and analytics.

**Custom domain (optional, later):** buy `vibetales.com` (~10 USD/year at
Namecheap or Cloudflare) → Vercel → Project → Settings → Domains → add it.
SSL is automatic and free.

## TROUBLESHOOTING

| Problem | Fix |
| --- | --- |
| Vercel build fails | Settings → check the build log; most common cause is a missing file from the GitHub upload — re-upload the missing file |
| WhatsApp button opens nothing | Your `whatsapp` number in `src/config/site.ts` has a wrong format — must be digits only, country code first |
| Code "invalid" for a reader | Add their code to `unlockCodes` in `src/config/site.ts` and commit |
| Site says placeholder MoMo number | You forgot Step "BEFORE YOU SHARE" — update `src/config/site.ts` |

---

## V2 — WHAT'S NEW IN THIS UPDATE

1. **Write page (`/write`)** — readers type/paste their own story and send it.
   Every story lands in your inbox as "pending" (nothing publishes itself).
2. **Owner Room (`/admin`)** — your private control room. Type your secret
   password, read each story, then **Publish to Community**, **Reject**,
   take it back later, or **Delete**. There is also a one-tap WhatsApp link
   to contact the writer.
3. **Community page (`/community`)** — shows only stories you approved,
   with the writer's pen name credited.
4. **Install as an app** — visitors can now "Add to Home screen" and get the
   real VibeTales flame icon, fullscreen, like an app from a store.

### One-time setup (about 5 minutes)

**A. Create the free story database (Vercel):**
1. Vercel dashboard → your `vibetales` project → tab **Storage**
2. **Create Database** → choose **Neon** (the free Postgres) → name it
   `vibetales-db` → leave region as default → **Create**
3. When it offers, **Connect to project** → pick `vibetales` → environment
   Production → Connect. Vercel fills in all the keys automatically.

**B. Choose your Owner Room password:**
1. Project → **Settings** → **Environment Variables**
2. Key: `ADMIN_PASSWORD` · Value: any secret phrase only you know
   (example style: `Kumba-Bright-2026!`) → Save

**C. Upload the new files (GitHub):** drag everything from this update into
your repo like the first time → Commit. Vercel redeploys (~2 min).

**D. Test it:** open `/write`, send a test story → open `/admin`, type your
password → Publish it → see it on `/community`. Delete the test after.

Notes: the story table creates itself on first use — nothing to run.
The free database plan is plenty for years of stories. If the database
is ever not connected, the site still works normally and shows a polite
"inbox not connected" message instead of breaking.

---

## V3 — Drama swipe, Premium shelf, Market prices (this update)

**What's new:**
- **/series — Drama Series swipe feed.** Full-screen, TikTok-style. Reading
  to the end pulls the next episode of the same series; lingering keeps the
  story going; skipping too fast brings a fresh story; skipping 2 in a row
  twice opens "pick your series" mode. Love + Share on every slide, and the
  bottom-nav **Drama** tab now opens this page.
- **Sell as Premium.** In the Owner Room every waiting story now has a
  **Sell as Premium** button. Premium stories appear on **/premium-stories**
  (the Premium shelf). Readers see a teaser, pay 500 FCFA MoMo, send proof on
  WhatsApp, get a code (from `unlockCodes` in `src/config/site.ts`), type it
  once — that browser unlocks forever. The paid text is only ever delivered
  by the server after a valid code, never hidden in the page.
- **/markets — Market prices (Feeds).** Cocoa ≈ $5,660/t, Arabica coffee ≈
  $6,724/t, palm oil ≈ $1,042/t, auto-converted to FCFA, with a local market
  watch. To refresh numbers later, edit `src/config/markets.ts` on GitHub
  (pencil icon) and change `updatedAt`.
- **Ad slots removed.** Only the honest "Sponsored" smartlink remains.

**Install (same as always):**
1. Extract this zip. Open your repo on GitHub → **Add file → Upload files**.
2. Drag ALL files and folders from the zip onto the page → **Commit changes**.
3. Wait for the Vercel deploy to show *Ready* (~2 min).

**Test tour:** `/series` swipe a few → home → `/markets` → Owner Room →
press **Sell as Premium** on a story → open `/premium-stories` → tap it →
unlock with a code from `src/config/site.ts` → read.

**Notifications (question answered):** Yes — real web push is possible on
Vercel (unlike InfinityFree). It needs a small future upgrade (push keys +
a subscriptions table). Easiest today: create a free **WhatsApp Channel**
and post every new story — readers who follow it get notified instantly.

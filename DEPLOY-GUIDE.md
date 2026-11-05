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
- **/series — Drama Series swipe feed.** Full-screen, one-swipe video feed. Watching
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

---

## v4 — THE LIVING APP (movies, accounts, comments, notifications)

**What's new:**
- **Drama Series is now MOVIES.** `/series` is a full-screen video feed:
  vertical swipe, tap to pause, sound button, and a pointing-hand coach that
  shows the swipe gesture on first entry. The binge brain is still inside:
  watch till the end -> next episode plays; linger -> next episode; swipe
  away too fast -> a fresh series begins; skip 2 episodes twice -> the app
  politely asks you to pick a series yourself. Browse button (grid) lets
  anyone choose a series anytime.
- **8 placeholder trailer clips** ship inside `public/movies/` (branded
  color-motion clips, ~14s each). They prove the whole experience and cost
  nothing. Replace them with real drama videos whenever you are ready (below).
- **Accounts — Join button** in the header. Name + password, no email.
  Logged-in readers can like, dislike, comment, reply and follow writers.
- **Comments everywhere.** Community stories AND jokes now have a comment
  section with replies, like buttons on comments, #hashtags and @mentions —
  tap a tag or mention to filter the conversation.
- **Follow writers.** Writers who post while logged in get a Follow button on
  Community. Readers get a "From writers I follow" filter.
- **Real push notifications.** Readers get a "Never miss a new drop" banner;
  accepting it subscribes their phone/browser. YOU broadcast from the Owner
  Room ("Notify your readers") — title + message + which page to open.

**ONE-TIME SETUP — switch notifications on (5 minutes):**
1. Copy these two keys exactly:
   - VAPID_PUBLIC_KEY = BFAzpLtD4mjZR88hH94uIwu5oWKJylEt6H5z8UOPalVLfx-8pwRi8RuytR9o7jBwGDxKjlBsLESb2I2-U5_TSeU
   - VAPID_PRIVATE_KEY = lZCPOysB7JNKjW4OCGZr54jH_ALBe1aaN49kmaiblCQ
2. Vercel → your project → Settings → Environment Variables → add BOTH
   (paste name, paste value, Save, repeat for the second).
3. Deployments → Redeploy (so the keys get picked up).
4. Done. The Owner Room broadcast box stops warning and starts sending.

**iPhone note (Apple's rule, not ours):** notifications work after the app
is installed — open the site in Safari → Share → Add to Home Screen → open
the installed app → accept alerts. Android/Chrome works right away.

**Replace the placeholder movies with real dramas:**
1. Get your video files ready (mp4, vertical looks best).
2. Easy path: create a free cloudinary.com account → Upload → copy the
   secure .mp4 link of each video. (Or drop files into `public/movies/` on
   GitHub if each file is under ~50 MB.)
3. Open `vibetales-v2-update/src/content/movies.ts` on GitHub (pencil icon)
   and paste your link into `videoUrl` for each episode. Keep `n:` in order.
   Tip: real episodes can be any length — 60 seconds to 20 minutes.

**Let an AI chat write stories straight into your Owner Room:**
Paste this brief into that chat:
"Write and publish stories directly to my platform. For each story, make an
HTTP POST request (Content-Type: application/json) to
https://vibetales.vercel.app/api/submit
with exactly these fields:
{"title":"...","author":"VibeTales Desk","whatsapp":"","category":"Thriller","body":"<full story text>","website":""}
Rules: body must be 100–80000 characters; category must be one of Drama,
Short story, Jokes, Thriller, Romance, Other; "website" must stay an empty
string. Send ONE story per request, then show me the JSON response —
{"ok":true} means it is waiting in my Owner Room for approval."
If that chat cannot make HTTP requests, have it output each story as plain
text, then you paste it into the /write page — same result.


---

## v4.1 — Add your own dramas & movies (new)

**Where dramas come from now — two doors:**

1. **You (the Owner):** open `/admin` (Owner Room) -> the blue
   "Dramas & Movies" card. Paste a title, a video link and one
   teasing line -> "Publish to Drama Series now". It plays in the
   swipe feed immediately, at the front.

2. **Creators/writers:** on the `/write` page they pick the category
   "Drama / Movie", paste their video link + a short hook, and send.
   It waits in your Owner Room under "Sent by creators" — your
   "Send to Series" button puts it live (or "Not now" hides it).

**Video links that work:**
- YouTube links (watch, share, shorts) — unlisted videos work great.
  The feed shows the video's thumbnail; tapping plays it with sound.
- Direct .mp4 / .webm / .mov links (Cloudinary, any file host).

**Names fix in this version:** joining no longer rejects names with
spaces or capitals — "Johnny Blake" becomes @johnny_blake
automatically, on the form and behind the scenes.

---

## v4.2 — Every episode in YOUR hands (locks, per-reader unlocks, new chapters)

**The rule of the house:** once a story goes on sale, every episode
after the first locked one is locked too. That rule was broken by
accident — Hostel 12 Ep 5 ("Demolition") and Papa's Will Ep 5
("The Codicil") were free while Ep 4 was on sale. Fixed in this
version: both Ep 5s are locked like their Ep 4, and no episode can
accidentally ship free again — new chapters are locked by default.

### Your two new Owner Room cards

**1. "Stories & Episodes" (amber card)**
- Every story is listed with its episode count and how many are
  locked/free. Tap "Manage" to see every chapter.
- Next to each episode there is a switch:
  - "Free" button on a locked episode = make it free for everybody.
  - "Lock" button on a free episode = put it behind the 500 FCFA paywall.
  Changes apply to every reader's phone immediately, no redeploy.
- **Add an episode to an existing story:** pick the story, write the
  title and the text (empty line between paragraphs), leave
  "Lock this episode" ticked, press "Add episode". The story
  automatically knows it is the next chapter — readers continue
  exactly where they stopped. Episodes YOU added can also be edited
  (pencil) or deleted (bin) later.

**2. "Unlock for a reader" (purple card) — the lock that opens for ONE reader**
- When a reader pays the 500 FCFA and sends proof on WhatsApp, their
  message already contains their @name (the site puts it there).
- Type the @name, choose the story (or "EVERYTHING"), press
  "Open the lock for this reader".
- The unlock is saved on their ACCOUNT: it opens on every phone they
  sign in from, they keep it, and you can Revoke it anytime.
- The app checks the name for you — if nobody joined with that @name
  yet, it tells you instead of silently failing.
- Every unlock you grant is listed with your MoMo note.

### What the reader experiences
1. Opens a locked episode -> sees a teaser + the payment steps.
2. If they have no account: "Join free first" (20 seconds) — because
   the unlock needs a name to attach to.
3. Pays 500 FCFA, taps WhatsApp — @name + story title pre-filled.
4. You grant the unlock in the Owner Room.
5. Reader presses "I've paid — check now" -> the episode opens and
   they continue exactly where they stopped. Readers who were granted
   while offline just open the episode normally — the app checks
   their account automatically.

### Unlock codes — safer now
- The codes (VIBE-PAID-01 / VIBE-PAID-02) are no longer visible in
  the page source. They are checked on the server only.
- A code now unlocks the reader's ACCOUNT (they must Join/sign in
  first), so an unlock is never lost when they change phone.
- Edit codes in `vibetales-v2-update/src/lib/codes.ts`.
- Premium shelf stories work the same: the Owner grant opens them,
  and a code typed while signed in is remembered on the account.

**Still required (one-time, already done if you followed v2):** the
Vercel database (Storage tab) — locks, added episodes and reader
unlocks all live there. If the database is ever disconnected the app
falls back to the lock states shipped inside the code and tells you.

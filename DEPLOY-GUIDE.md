# VibeTales — Owner Guide (v4.1)

Your site: **https://vibetales.vercel.app**
Repo: github.com/johnnyblakejb1-ops/vibetales (private) — every push to `main`
redeploys the site automatically in about a minute.

---

## THE DAILY STUFF — WHERE EVERYTHING LIVES

| You want to… | Go to |
| --- | --- |
| Add your own drama (video) | `/admin` → Owner Room → **Drama card** |
| Approve dramas from creators | `/admin` → Owner Room → Drama card list |
| Approve text stories | `/admin` → Owner Room story inbox |
| Sell a story for 500 FCFA | Owner Room → **Sell as Premium** |
| Send a push alert to readers | Owner Room → **Notify your readers** |

Everything in the Owner Room is protected by your ADMIN_PASSWORD.

---

## WHERE TO ADD DRAMAS (yours)

1. Open **https://vibetales.vercel.app/admin** and enter your owner password.
2. Find the **Drama card** (green).
3. Fill in: **Title**, a short **Description**, and the **Video link**.
   - YouTube links work best — upload your video as **unlisted**, then paste
     the link. It plays right inside your site.
   - Any direct link ending in `.mp4` also plays.
4. Tap **Add drama** — it goes LIVE immediately on the
   **Drama Series page** (`/series`), in the swipe feed with your other movies.
5. Below the form is your drama list: **Make live / Hide / Delete** any item.

Tip: small `.mp4` files can also be dropped into the repo folder
`vibetales-v2-update/public/movies/` on GitHub, then use the link
`/movies/your-file.mp4` as the video link.

## WHERE CREATORS SEND THEIR DRAMAS

1. A creator opens the **Write** page (`/write`) and picks the category
   **Drama / Movie**.
2. The form switches to drama mode: they paste their **video link**, write a
   short description and their name/WhatsApp.
3. Their drama lands in your Owner Room drama list as **"Waiting"** — it does
   NOT appear on the site until you approve it.
4. You watch the link, then tap **Make live** — their drama plays on
   `/series` with their name credited. Or **Hide / Delete** it.

Text stories still work the old way: **Write page → story inbox in Owner
Room → Publish to Community / Sell as Premium**.

---

## JOIN / ACCOUNTS (fixed)

Readers tap **Join**, pick a name + password — no email needed. The name box
now tidies itself: spaces, dots and @ signs are cleaned automatically
("Johnny Blake" becomes @johnny_blake), so the old confusing error is gone.
Accounts let readers like, comment, follow writers and receive alerts.

## NEW EPISODES IN THIS UPDATE

- **Papa's Will — Ep 5: "The Codicil"** — an heir demands 40% with Tabi as
  his witness; Bebi counters with the ledger's month-one page; the codicil
  says the ledger must never stop; and M. Ndifor signed out the notary's
  second envelope six years ago…
- **Hostel 12 — Ep 5: "Demolition"** — Block C is slated for bulldozing on
  orders signed by the voice on the recovered recording; Madam Eta's
  redemption plays out live on a podcast; and the empty fourth bed creaks on
  tape. Twice.

Both are free to read under their series on the home screen. To make any
episode Premium (500 FCFA), ask your assistant to flip its `premium` flag.

---

## STILL ON YOUR TO-DO LIST

1. **Push notifications** — the Owner Room "Notify your readers" card needs
   the two VAPID keys from the previous guide added in Vercel → Settings →
   Environment Variables (`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`), then
   Deployments → Redeploy. Until then the card will report no devices.
2. **Revoke the GitHub token on Friday** — you gave a temporary key for
   direct repairs; when the door closes, revoke it in GitHub → Settings →
   Developer settings → Fine-grained tokens.
3. **Test tour** — Join with a messy name (watch it tidy itself), swipe
   `/series`, open both new Ep 5s, send a test drama from `/write` with
   category "Drama / Movie", approve it in the Owner Room.

## TROUBLESHOOTING

| Problem | Fix |
| --- | --- |
| Vercel build fails | Check the build log in Deployments; 9 times out of 10 a file is missing — ask your assistant |
| Deployment blocked (commit email) | Commits must use `johnnyblakejb1-ops <johnnyblakejb1@gmail.com>` — already configured |
| YouTube video won't play | Make sure the link starts with `https://youtube.com/` or `https://youtu.be/` and the video is Unlisted or Public |
| "Database not connected" | Vercel → Storage tab → the Neon database must be connected to the project |
| WhatsApp button opens nothing | Number in `src/config/site.ts` must be digits only with country code |

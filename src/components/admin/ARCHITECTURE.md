# Owner Room — architecture map

Read this once and the admin code stops being confusing. Everything lives in
`src/components/admin/` and `src/app/admin/`. There is exactly ONE state owner
and ONE UI kit — no prop avalanches, no duplicated fetch logic.

## The one rule

**All admin state lives in `useOwnerRoom()`** (`use-owner.ts`). Every tab reads
the same `room` object; nobody else fetches submissions or holds passwords.

```
src/app/admin/page.tsx        ← gate only: password form → <OwnerConsole room={room}/>
src/components/admin/
  use-owner.ts                ← THE data layer: session, submissions, decisions
  console.tsx                 ← Mission Control shell: left rail (desktop) /
                                pill bar (mobile) + which room is visible
  kit.tsx                     ← the single UI kit: Loader, StatCard, GuideCard
  inbox.tsx                   ← INBOX room: StoryList + EmptyInbox
  episodes.tsx                ← EPISODES room: add chapters, flip free/locked
  dramas.tsx                  ← DRAMAS room: swipe feed manager
  unlocks.tsx                 ← UNLOCKS room: open stories for a reader's @name
  broadcast.tsx               ← BROADCAST room: web-push to all subscribers
  types.ts                    ← shared types (Submission, DramaRowUi, …)
```

## Data flow

```
useOwnerRoom()
  ├─ load(password)      → POST /api/admin/list     → items[]
  ├─ decide(id, action)  → POST /api/admin/decide   → one item updated
  ├─ lock()              → clears saved password + state
  └─ Overview stat       → POST /api/dramas/manage (action:"list") → live count
```

- The password is remembered on this device only (`localStorage`, key
  `vt_owner_password`) and sent with every admin request. There is no cookie
  session — the password IS the session.
- `pending` / `decided` are derived in the hook, so tabs never re-filter.

## The five rooms

| Room | File | What it does |
| --- | --- | --- |
| Overview | `console.tsx` | Stat cards + guide cards + "waiting" banner |
| Inbox | `inbox.tsx` | Publish / sell / hide / delete submissions |
| Episodes | `episodes.tsx` | Add owner chapters, lock/unlock episodes |
| Dramas | `dramas.tsx` | Publish videos, approve creator submissions |
| Unlocks | `unlocks.tsx` | Grant per-reader unlocks after MoMo |
| Broadcast | `broadcast.tsx` | Send a push notification to all readers |

## Server side

`src/app/api/admin/*` — `list`, `decide`, `readers`, `notify`. Each route checks
`ADMIN_PASSWORD` (env var on Vercel) before touching the database.

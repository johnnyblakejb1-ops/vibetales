"use client";

// ============================================================
// OwnerConsole — Mission Control v3.
// IA: five rooms (Overview · Inbox · Episodes · Dramas ·
// Unlocks · Broadcast). Desktop gets a sticky LEFT RAIL; phones
// keep the horizontal pill bar. One `room` object from
// useOwnerRoom() powers everything — no prop avalanches.
// See ARCHITECTURE.md in this folder for the full map.
// ============================================================
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  BellRing, BookOpen, Clapperboard, Gem, Gauge, Inbox, LogOut, RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SectionHead } from "@/components/vibetales/fx";
import { StoryList, EmptyInbox } from "./inbox";
import { EpisodesCard } from "./episodes";
import { DramasCard } from "./dramas";
import { UnlocksCard } from "./unlocks";
import { BroadcastCard } from "./broadcast";
import { Loader, StatCard, GuideCard } from "./kit";
import type { OwnerRoom } from "./use-owner";

type Tab = "overview" | "inbox" | "episodes" | "dramas" | "unlocks" | "broadcast";

const TABS: { key: Tab; label: string; icon: React.ElementType; hint: string }[] = [
  { key: "overview", label: "Overview", icon: Gauge, hint: "The whole room at a glance" },
  { key: "inbox", label: "Inbox", icon: Inbox, hint: "Writers waiting for your decision" },
  { key: "episodes", label: "Episodes", icon: BookOpen, hint: "Add chapters · flip locks" },
  { key: "dramas", label: "Dramas", icon: Clapperboard, hint: "The swipe video feed" },
  { key: "unlocks", label: "Unlocks", icon: Gem, hint: "Open stories readers paid for" },
  { key: "broadcast", label: "Broadcast", icon: BellRing, hint: "Ping every reader's phone" },
];

/* ---------- the left rail (desktop) ---------- */
function RailNav({
  tab,
  setTab,
  inboxCount,
  room,
}: {
  tab: Tab;
  setTab: (t: Tab) => void;
  inboxCount: number;
  room: OwnerRoom;
}) {
  return (
    <aside className="sticky top-[136px] hidden w-56 shrink-0 flex-col gap-1 lg:flex">
      <p className="mb-2 px-3 font-mono text-[10px] uppercase tracking-[0.28em] text-cyan-300/70">
        Mission control
      </p>
      {TABS.map((t) => {
        const Icon = t.icon;
        const active = tab === t.key;
        return (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-left outline-none transition-all focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? "border border-violet-400/30 bg-gradient-to-r from-violet-600/25 to-fuchsia-600/15 text-white shadow-[0_0_20px_-8px_oklch(0.67_0.26_315/0.9)]"
                : "border border-transparent text-muted-foreground hover:bg-white/[0.04] hover:text-foreground",
            )}
          >
            <Icon className={cn("h-4 w-4 shrink-0", active ? "text-fuchsia-300" : "")} />
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-bold leading-tight">{t.label}</span>
              <span className="block truncate text-[10.5px] text-muted-foreground">{t.hint}</span>
            </span>
            {t.key === "inbox" && inboxCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-cyan-400 px-1 text-[10px] font-black text-black">
                {inboxCount}
              </span>
            )}
          </button>
        );
      })}

      <div className="mt-4 border-t border-white/[0.07] pt-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => room.load(room.password)}
          disabled={room.loading}
          className="h-8 w-full justify-start gap-1.5 rounded-xl px-3 text-xs text-muted-foreground"
        >
          {room.loading ? <Loader /> : <RefreshCw className="h-3.5 w-3.5" />} Refresh data
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={room.lock}
          className="h-8 w-full justify-start gap-1.5 rounded-xl px-3 text-xs text-muted-foreground hover:text-destructive"
        >
          <LogOut className="h-3.5 w-3.5" /> Lock the room
        </Button>
      </div>
    </aside>
  );
}

/* ---------- the pill bar (mobile) ---------- */
function PillNav({
  tab,
  setTab,
  inboxCount,
  room,
}: {
  tab: Tab;
  setTab: (t: Tab) => void;
  inboxCount: number;
  room: OwnerRoom;
}) {
  return (
    <div className="sticky top-[136px] z-30 -mx-4 px-4 py-2 lg:hidden">
      <div className="glass-strong flex items-center gap-1.5 overflow-x-auto rounded-2xl p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all",
                active
                  ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-[0_0_16px_-4px_oklch(0.67_0.26_315/0.8)]"
                  : "text-muted-foreground hover:bg-white/[0.05] hover:text-foreground",
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
              {t.key === "inbox" && inboxCount > 0 && (
                <span className="ml-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-cyan-400 px-1 text-[9px] font-black text-black">
                  {inboxCount}
                </span>
              )}
            </button>
          );
        })}
        <span className="mx-1 h-5 w-px shrink-0 bg-white/10" />
        <Button
          variant="ghost"
          size="sm"
          onClick={() => room.load(room.password)}
          disabled={room.loading}
          className="h-8 shrink-0 gap-1.5 rounded-xl px-2.5 text-xs text-muted-foreground"
        >
          {room.loading ? <Loader /> : <RefreshCw className="h-3.5 w-3.5" />} Refresh
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={room.lock}
          className="h-8 shrink-0 gap-1.5 rounded-xl px-2.5 text-xs text-muted-foreground hover:text-destructive"
        >
          <LogOut className="h-3.5 w-3.5" /> Lock
        </Button>
      </div>
    </div>
  );
}

export function OwnerConsole({ room }: { room: OwnerRoom }) {
  const [tab, setTab] = useState<Tab>("overview");
  const { pending, decided, loading, busyId, error, liveDramas } = room;

  return (
    <div className="lg:flex lg:gap-6">
      <RailNav tab={tab} setTab={setTab} inboxCount={pending.length} room={room} />
      <PillNav tab={tab} setTab={setTab} inboxCount={pending.length} room={room} />

      <div className="min-w-0 flex-1 space-y-6 lg:mt-0">
        {/* keep the layout balanced: on desktop the rail is sticky, content flows beside it */}
        <div className="hidden lg:block" />

        {error && (
          <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {error}
          </p>
        )}

        {/* ============ OVERVIEW ============ */}
        {tab === "overview" && (
          <div className="space-y-6">
            <SectionHead eyebrow="Mission control" title="Overview" />

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatCard value={pending.length} label="Waiting for you" hint="new submissions" tone="violet" onClick={() => setTab("inbox")} />
              <StatCard value={room.items.filter((it) => it.status === "approved").length} label="Live stories" hint="on Community" tone="emerald" onClick={() => setTab("inbox")} />
              <StatCard value={room.items.filter((it) => it.status === "premium").length} label="On sale" hint="Premium shelf" tone="gold" onClick={() => setTab("inbox")} />
              <StatCard
                value={liveDramas === null ? "—" : liveDramas}
                label="Dramas playing"
                hint="on the Series feed"
                tone="cyan"
                onClick={() => setTab("dramas")}
              />
            </div>

            {pending.length > 0 && (
              <button
                onClick={() => setTab("inbox")}
                className="holo-frame group flex w-full items-center justify-between gap-3 rounded-2xl p-4 text-left"
              >
                <span className="flex items-center gap-3">
                  <span className="live-dot" />
                  <span>
                    <span className="block font-display text-sm font-bold">
                      {pending.length} stor{pending.length === 1 ? "y" : "ies"} waiting for your decision
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      Open the Inbox to publish, sell or hide.
                    </span>
                  </span>
                </span>
                <span className="btn-neon shrink-0 rounded-full px-4 py-1.5 text-xs font-bold">Open Inbox</span>
              </button>
            )}

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <GuideCard
                icon={<Inbox className="h-4 w-4" />}
                tone="violet"
                title="Inbox"
                body="Every story sent from the Write page lands here. Publish it free, sell it premium, or hide it."
                onClick={() => setTab("inbox")}
              />
              <GuideCard
                icon={<BookOpen className="h-4 w-4" />}
                tone="fuchsia"
                title="Episodes"
                body="Add new chapters to any story and flip episodes between Free and Locked."
                onClick={() => setTab("episodes")}
              />
              <GuideCard
                icon={<Clapperboard className="h-4 w-4" />}
                tone="cyan"
                title="Dramas"
                body="Publish videos to the swipe feed and approve creator submissions."
                onClick={() => setTab("dramas")}
              />
              <GuideCard
                icon={<Gem className="h-4 w-4" />}
                tone="gold"
                title="Unlocks"
                body="After a reader pays on MoMo, open the lock for that reader's @name — it works on every device."
                onClick={() => setTab("unlocks")}
              />
              <GuideCard
                icon={<BellRing className="h-4 w-4" />}
                tone="cyan"
                title="Broadcast"
                body="Ping every subscribed reader's phone — perfect for “new episode is live” moments."
                onClick={() => setTab("broadcast")}
              />
            </div>
          </div>
        )}

        {/* ============ INBOX ============ */}
        {tab === "inbox" && (
          <div className="space-y-6">
            {loading && room.items.length === 0 ? (
              <div className="flex justify-center py-14">
                <Loader big />
              </div>
            ) : room.items.length === 0 ? (
              <EmptyInbox />
            ) : (
              <>
                <StoryList title="Waiting for your decision" items={pending} busyId={busyId} onDecide={room.decide} />
                <StoryList title="Already decided" items={decided} busyId={busyId} onDecide={room.decide} />
              </>
            )}
          </div>
        )}

        {tab === "episodes" && <EpisodesCard password={room.password} />}
        {tab === "dramas" && <DramasCard password={room.password} />}
        {tab === "unlocks" && <UnlocksCard password={room.password} />}
        {tab === "broadcast" && <BroadcastCard password={room.password} />}
      </div>
    </div>
  );
}

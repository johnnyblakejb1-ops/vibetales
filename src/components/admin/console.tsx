"use client";

// ============================================================
// OwnerConsole — the mission-control shell. Everything that used
// to be one endless scroll now lives in six focused tabs:
// Overview, Inbox, Episodes, Dramas, Unlocks, Broadcast.
// ============================================================
import { useEffect, useState } from "react";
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
import type { DecideAction, DramaRowUi, Submission } from "./shared";

type Tab = "overview" | "inbox" | "episodes" | "dramas" | "unlocks" | "broadcast";

const TABS: { key: Tab; label: string; icon: React.ElementType }[] = [
  { key: "overview", label: "Overview", icon: Gauge },
  { key: "inbox", label: "Inbox", icon: Inbox },
  { key: "episodes", label: "Episodes", icon: BookOpen },
  { key: "dramas", label: "Dramas", icon: Clapperboard },
  { key: "unlocks", label: "Unlocks", icon: Gem },
  { key: "broadcast", label: "Broadcast", icon: BellRing },
];

export function OwnerConsole({
  password,
  items,
  loading,
  busyId,
  error,
  onDecide,
  onRefresh,
  onLock,
}: {
  password: string;
  items: Submission[];
  loading: boolean;
  busyId: number | null;
  error: string;
  onDecide: (id: number, action: DecideAction) => void;
  onRefresh: () => void;
  onLock: () => void;
}) {
  const [tab, setTab] = useState<Tab>("overview");
  const [liveDramas, setLiveDramas] = useState<number | null>(null);

  const pending = items.filter((it) => it.status === "pending");
  const rest = items.filter((it) => it.status !== "pending");
  const approved = items.filter((it) => it.status === "approved").length;
  const premium = items.filter((it) => it.status === "premium").length;

  // light fetch for the Overview stat — same call the Dramas tab uses
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch("/api/dramas/manage", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password, action: "list" }),
        });
        const d = await res.json().catch(() => ({}));
        if (alive && res.ok && d.ok) {
          setLiveDramas(((d.dramas || []) as DramaRowUi[]).filter((r) => r.status === "live").length);
        }
      } catch {
        // offline — the stat just stays unknown
      }
    })();
    return () => {
      alive = false;
    };
  }, [password]);

  return (
    <div className="space-y-6">
      {/* ============ TAB BAR ============ */}
      <div className="sticky top-[104px] z-30 -mx-4 px-4 py-2">
        <div className="glass-strong flex items-center gap-1.5 overflow-x-auto rounded-2xl p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.key;
            const count = t.key === "inbox" ? pending.length : 0;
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
                {count > 0 && (
                  <span className="ml-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-cyan-400 px-1 text-[9px] font-black text-black">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
          <span className="mx-1 h-5 w-px shrink-0 bg-white/10" />
          <Button variant="ghost" size="sm" onClick={onRefresh} disabled={loading} className="h-8 shrink-0 gap-1.5 rounded-xl px-2.5 text-xs text-muted-foreground">
            {loading ? <Loader /> : <RefreshCw className="h-3.5 w-3.5" />} Refresh
          </Button>
          <Button variant="ghost" size="sm" onClick={onLock} className="h-8 shrink-0 gap-1.5 rounded-xl px-2.5 text-xs text-muted-foreground hover:text-destructive">
            <LogOut className="h-3.5 w-3.5" /> Lock
          </Button>
        </div>
      </div>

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
            <StatCard
              value={pending.length}
              label="Waiting for you"
              hint="new submissions"
              tone="violet"
              onClick={() => setTab("inbox")}
            />
            <StatCard value={approved} label="Live stories" hint="on Community" tone="emerald" onClick={() => setTab("inbox")} />
            <StatCard value={premium} label="On sale" hint="Premium shelf" tone="gold" onClick={() => setTab("inbox")} />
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
              className="neon-frame group flex w-full items-center justify-between gap-3 rounded-2xl p-4 text-left"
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
          {loading && items.length === 0 ? (
            <div className="flex justify-center py-14">
              <Loader big />
            </div>
          ) : items.length === 0 ? (
            <EmptyInbox />
          ) : (
            <>
              <StoryList
                title="Waiting for your decision"
                items={pending}
                busyId={busyId}
                onDecide={onDecide}
              />
              <StoryList
                title="Already decided"
                items={rest}
                busyId={busyId}
                onDecide={onDecide}
              />
            </>
          )}
        </div>
      )}

      {tab === "episodes" && <EpisodesCard password={password} />}
      {tab === "dramas" && <DramasCard password={password} />}
      {tab === "unlocks" && <UnlocksCard password={password} />}
      {tab === "broadcast" && <BroadcastCard password={password} />}
    </div>
  );
}

function Loader({ big = false }: { big?: boolean }) {
  return (
    <svg
      className={cn("animate-spin text-fuchsia-400", big ? "h-7 w-7" : "h-3.5 w-3.5")}
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path d="M22 12a10 10 0 0 1-10 10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

function StatCard({
  value,
  label,
  hint,
  tone,
  onClick,
}: {
  value: number | string;
  label: string;
  hint: string;
  tone: "violet" | "emerald" | "gold" | "cyan";
  onClick: () => void;
}) {
  const tones: Record<string, { text: string; shadow: string }> = {
    violet: { text: "text-violet-300", shadow: "[text-shadow:0_0_18px_oklch(0.67_0.23_310/0.65)]" },
    emerald: { text: "text-emerald-300", shadow: "[text-shadow:0_0_18px_oklch(0.75_0.17_162/0.65)]" },
    gold: { text: "text-amber-300", shadow: "[text-shadow:0_0_18px_oklch(0.83_0.16_85/0.6)]" },
    cyan: { text: "text-cyan-300", shadow: "[text-shadow:0_0_18px_oklch(0.79_0.13_215/0.65)]" },
  };
  const t = tones[tone];
  return (
    <button onClick={onClick} className="glass card-neon rounded-2xl p-4 text-left">
      <p className={cn("font-display text-3xl font-bold leading-none", t.text, t.shadow)}>{value}</p>
      <p className="mt-2 text-xs font-bold">{label}</p>
      <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">{hint}</p>
    </button>
  );
}

function GuideCard({
  icon,
  tone,
  title,
  body,
  onClick,
}: {
  icon: React.ReactNode;
  tone: "violet" | "cyan" | "fuchsia" | "gold";
  title: string;
  body: string;
  onClick: () => void;
}) {
  const tones: Record<string, string> = {
    violet: "bg-violet-500/12 text-violet-300",
    cyan: "bg-cyan-500/12 text-cyan-300",
    fuchsia: "bg-fuchsia-500/12 text-fuchsia-300",
    gold: "bg-amber-500/12 text-amber-300",
  };
  return (
    <button onClick={onClick} className="glass card-neon rounded-2xl p-4 text-left">
      <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl", tones[tone])}>{icon}</span>
      <p className="mt-3 font-display text-sm font-bold">{title}</p>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{body}</p>
    </button>
  );
}

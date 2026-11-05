"use client";

// ============================================================
// Inbox — reader submissions waiting for a decision.
// Publish to Community, sell as Premium, reject, hide or delete.
// ============================================================
import { Button } from "@/components/ui/button";
import {
  Check, EyeOff, Gem, MessageCircle, Trash2, Undo2, Inbox as InboxIcon,
} from "lucide-react";
import { STATUS_STYLES, type DecideAction, type Submission } from "./shared";

export function StoryList({
  title,
  items,
  busyId,
  onDecide,
}: {
  title: string;
  items: Submission[];
  busyId: number | null;
  onDecide: (id: number, action: DecideAction) => void;
}) {
  if (items.length === 0) return null;
  return (
    <section>
      <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
        {title}
      </h2>
      <div className="space-y-4">
        {items.map((it) => {
          const badge = STATUS_STYLES[it.status];
          const busy = busyId === it.id;
          const date = new Date(it.createdAt);
          const dateStr = isNaN(date.getTime())
            ? ""
            : date.toLocaleDateString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
          return (
            <article key={it.id} className="glass overflow-hidden rounded-2xl">
              <div className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-display font-bold">{it.title}</h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      by <span className="font-medium text-foreground/80">{it.author}</span>
                      {it.authorUsername ? <span className="text-violet-300"> @{it.authorUsername}</span> : null}
                      {it.category ? ` · ${it.category}` : ""}
                      {it.genre ? ` · ${it.genre}` : ""}
                      {dateStr ? ` · ${dateStr}` : ""}
                    </p>
                  </div>
                  <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badge.className}`}>
                    {badge.label}
                  </span>
                </div>

                <p className="mt-3 max-h-64 overflow-y-auto whitespace-pre-wrap rounded-xl border border-white/[0.06] bg-background/50 p-3 text-sm leading-relaxed">
                  {it.body}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {it.status === "pending" && (
                    <>
                      <Button
                        size="sm"
                        disabled={busy}
                        onClick={() => onDecide(it.id, "publish")}
                        className="rounded-lg bg-emerald-600 font-semibold text-white hover:bg-emerald-500"
                      >
                        <Check className="mr-1 h-3.5 w-3.5" /> Publish to Community
                      </Button>
                      <Button
                        size="sm"
                        disabled={busy}
                        onClick={() => onDecide(it.id, "premium")}
                        className="btn-gold rounded-lg font-semibold"
                      >
                        <Gem className="mr-1 h-3.5 w-3.5" /> Sell as Premium
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy}
                        onClick={() => onDecide(it.id, "reject")}
                        className="rounded-lg text-muted-foreground"
                      >
                        <EyeOff className="mr-1 h-3.5 w-3.5" /> Reject
                      </Button>
                    </>
                  )}
                  {it.status === "approved" && (
                    <>
                      <Button size="sm" variant="outline" disabled={busy} onClick={() => onDecide(it.id, "unpublish")} className="rounded-lg">
                        <Undo2 className="mr-1 h-3.5 w-3.5" /> Take off Community
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busy}
                        onClick={() => onDecide(it.id, "premium")}
                        className="rounded-lg border-amber-500/40 text-amber-300 hover:bg-amber-500/10"
                      >
                        <Gem className="mr-1 h-3.5 w-3.5" /> Move to Premium shelf
                      </Button>
                    </>
                  )}
                  {it.status === "premium" && (
                    <>
                      <Button size="sm" variant="outline" disabled={busy} onClick={() => onDecide(it.id, "unpublish")} className="rounded-lg">
                        <Undo2 className="mr-1 h-3.5 w-3.5" /> Take off sale
                      </Button>
                      <Button size="sm" variant="outline" disabled={busy} onClick={() => onDecide(it.id, "publish")} className="rounded-lg">
                        <Check className="mr-1 h-3.5 w-3.5" /> Make it free on Community
                      </Button>
                    </>
                  )}
                  {it.status === "rejected" && (
                    <>
                      <Button size="sm" variant="outline" disabled={busy} onClick={() => onDecide(it.id, "unpublish")} className="rounded-lg">
                        <Undo2 className="mr-1 h-3.5 w-3.5" /> Move back to waiting
                      </Button>
                      <Button size="sm" variant="outline" disabled={busy} onClick={() => onDecide(it.id, "publish")} className="rounded-lg">
                        <Check className="mr-1 h-3.5 w-3.5" /> Publish anyway
                      </Button>
                    </>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={busy}
                    onClick={() => onDecide(it.id, "delete")}
                    className="rounded-lg text-destructive hover:text-destructive"
                  >
                    <Trash2 className="mr-1 h-3.5 w-3.5" /> Delete
                  </Button>
                  {it.whatsapp ? (
                    <a
                      href={`https://wa.me/${it.whatsapp.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                        `Hi ${it.author}! VibeTales here — about your story "${it.title}"…`,
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 items-center rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 text-xs font-medium text-emerald-400 transition-colors hover:bg-emerald-500/20"
                    >
                      <MessageCircle className="mr-1.5 h-3.5 w-3.5" /> WhatsApp {it.author}
                    </a>
                  ) : null}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function EmptyInbox() {
  return (
    <div className="glass rounded-2xl p-10 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 via-fuchsia-600 to-cyan-500 shadow-[0_0_28px_-6px_oklch(0.67_0.26_315/0.9)]">
        <InboxIcon className="h-6 w-6 text-white" />
      </span>
      <p className="mt-3 font-display font-bold">The inbox is clear</p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
        No stories yet. When someone sends one from the Write page, it appears here for your decision.
      </p>
    </div>
  );
}

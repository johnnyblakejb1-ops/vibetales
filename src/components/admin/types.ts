// ============================================================
// Owner Room — types & status language.
// ONE file that names everything the admin talks about:
// submissions, dramas, episodes, grants. No logic lives here.
// ============================================================

export type Submission = {
  id: number;
  title: string;
  author: string;
  authorUsername: string | null;
  whatsapp: string | null;
  category: string | null;
  genre: string | null;
  body: string;
  status: "pending" | "approved" | "rejected" | "premium";
  createdAt: string;
};

export type DecideAction = "publish" | "premium" | "reject" | "unpublish" | "delete";

export const STATUS_STYLES: Record<Submission["status"], { label: string; className: string }> = {
  pending: { label: "Waiting for you", className: "border-violet-500/50 bg-violet-500/10 text-violet-300" },
  approved: { label: "LIVE on Community", className: "border-emerald-500/50 bg-emerald-500/10 text-emerald-400" },
  premium: { label: "On sale — Premium 500 FCFA", className: "border-amber-500/50 bg-amber-500/10 text-amber-300" },
  rejected: { label: "Hidden", className: "border-border bg-muted text-muted-foreground" },
};

export type DramaRowUi = {
  id: number;
  title: string;
  description: string;
  video_url: string;
  added_by: string;
  status: "pending" | "live" | "hidden";
};

export const DRAMA_STATUS: Record<DramaRowUi["status"], { label: string; className: string }> = {
  pending: { label: "Waiting for you", className: "border-violet-500/50 bg-violet-500/10 text-violet-300" },
  live: { label: "Live on Drama Series", className: "border-emerald-500/50 bg-emerald-500/10 text-emerald-400" },
  hidden: { label: "Off the feed", className: "border-border bg-muted text-muted-foreground" },
};

export type EpMeta = { n: number; title: string; minutes: number; hook: string; premium?: boolean };
export type ExtraMeta = { id: number; n: number; title: string; minutes: number; hook: string; locked: boolean };
export type StoriesState = {
  ready: boolean;
  series: { id: string; title: string; tagline: string; episodes: EpMeta[] }[];
  locks: Record<string, Record<string, boolean>>;
  extras: Record<string, ExtraMeta[]>;
};

export type GrantRow = { id: number; username: string; series_id: string; note: string | null; created_at: string };
export type SuggestedReader = {
  username: string;
  lastEp: number | null;
  lastAt: string | null;
  unlocked: boolean;
  commenter: boolean;
};

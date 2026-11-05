// ============================================================
// Small shared header/footer for the standalone pages
// (/write, /community, /admin) so they match the main app look.
// The bottom navigation rides along on mobile.
// ============================================================
import Link from "next/link";
import { Flame, ArrowLeft } from "lucide-react";
import { site } from "@/config/site";
import { BottomNav } from "./shell";

export function PageHeader({ backLabel = "Back to stories" }: { backLabel?: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
          {backLabel}
        </Link>
        <Link href="/" className="flex items-center gap-2" aria-label={`${site.name} home`}>
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500 to-rose-600">
            <Flame className="h-4.5 w-4.5 text-white" />
          </span>
          <span className="text-lg font-bold tracking-tight">
            Vibe<span className="text-amber-500">Tales</span>
          </span>
        </Link>
      </div>
    </header>
  );
}

export function PageFooter() {
  return (
    <footer className="mt-auto border-t border-border/60 bg-background">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-1 px-4 pb-28 pt-6 text-center text-xs text-muted-foreground md:pb-32">
        <p className="font-semibold text-foreground/80">{site.name}</p>
        <p>{site.tagline}</p>
        <p className="mt-1 text-[11px] opacity-70">
          Original fiction. All series, characters and jokes are written for {site.name}.
        </p>
      </div>
    </footer>
  );
}

/** Wraps a standalone page in the same dark, cinematic look. */
export function PageShell({
  children,
  backLabel,
}: {
  children: React.ReactNode;
  backLabel?: string;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <PageHeader backLabel={backLabel} />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-28 pt-5 md:pb-32">{children}</main>
      <PageFooter />
      <BottomNav />
    </div>
  );
}

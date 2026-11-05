// ============================================================
// Small shared header/footer for the standalone pages
// (/write, /community, /admin) so they match the main app look.
// The bottom navigation rides along on mobile.
// ============================================================
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { site } from "@/config/site";
import { BottomNav, AppFooter } from "./shell";
import { VibeWordmark } from "./mark";

export function PageHeader({ backLabel = "Back to stories" }: { backLabel?: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-background/60 backdrop-blur-2xl">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-violet-500/50 to-transparent" />
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
          {backLabel}
        </Link>
        <Link href="/" className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={`${site.name} home`}>
          <VibeWordmark />
        </Link>
      </div>
    </header>
  );
}

/** Wraps a standalone page in the same futuristic look. */
export function PageShell({
  children,
  backLabel,
  width = "max-w-4xl",
}: {
  children: React.ReactNode;
  backLabel?: string;
  width?: "max-w-3xl" | "max-w-4xl" | "max-w-5xl";
}) {
  return (
    <div className="flex min-h-dvh flex-col text-foreground">
      <PageHeader backLabel={backLabel} />
      <main className={`mx-auto w-full ${width} flex-1 px-4 pb-28 pt-6 md:pb-32`}>{children}</main>
      <AppFooter />
      <BottomNav />
    </div>
  );
}

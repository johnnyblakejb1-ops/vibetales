// ============================================================
// Small shared header/footer for the standalone pages
// (/write, /community, /admin) so they match the main app look.
// The bottom navigation rides along on mobile.
// ============================================================
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { site } from "@/config/site";
import { BottomNav, VibeLogo } from "./shell";

export function PageHeader({ backLabel = "Back to stories" }: { backLabel?: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-background/60 backdrop-blur-2xl">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-violet-500/50 to-transparent" />
      <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
          {backLabel}
        </Link>
        <Link href="/" className="rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={`${site.name} home`}>
          <VibeLogo />
        </Link>
      </div>
    </header>
  );
}

export function PageFooter() {
  return (
    <footer className="relative mt-auto border-t border-white/[0.07] bg-background/40">
      <div className="grid-overlay pointer-events-none absolute inset-0 opacity-60" />
      <div className="relative mx-auto flex max-w-4xl flex-col items-center gap-1 px-4 pb-28 pt-8 text-center text-xs text-muted-foreground md:pb-32">
        <VibeLogo compact />
        <p className="font-display text-sm font-bold text-foreground/85">{site.name}</p>
        <p className="grad-text font-display text-sm font-semibold">{site.tagline}</p>
        <p className="mt-1 text-[11px] opacity-70">
          Original fiction. All series, characters and jokes are written for {site.name}.
        </p>
      </div>
    </footer>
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
      <PageFooter />
      <BottomNav />
    </div>
  );
}

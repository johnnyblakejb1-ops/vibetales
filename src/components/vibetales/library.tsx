"use client";

// ============================================================
// Library — the reader's own shelf. Every episode they saved with
// "Save offline" in the reader lives here, on the device:
//   · Read         — opens the episode, even with no internet
//   · Download .txt — a real file for sharing or keeping forever
//   · Remove       — take it off the shelf
// ============================================================
import { useVibe, type SavedEpisode } from "@/lib/store";
import { SponsoredLink } from "./monetize";
import { SeriesCover } from "./home";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  BookMarked,
  Clock,
  Download,
  LibraryBig,
  Trash2,
  WifiOff,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

function downloadTxt(item: SavedEpisode) {
  const text = [
    item.seriesTitle,
    `Episode ${item.ep}: ${item.epTitle}`,
    "",
    item.body,
    "",
    "— VibeTales",
  ].join("\n");
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${item.seriesTitle.replace(/[^\w-]+/g, "-")}-Ep${item.ep}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function LibraryView() {
  const navigate = useVibe((s) => s.navigate);
  const library = useVibe((s) => s.library);
  const removeFromLibrary = useVibe((s) => s.removeFromLibrary);
  const { toast } = useToast();

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate({ name: "home" })}
        className="flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <div className="relative overflow-hidden rounded-3xl border border-white/[0.09] bg-white/[0.02] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-14 -top-20 h-52 w-52 rounded-full bg-[radial-gradient(circle,oklch(0.7_0.17_162/0.4),transparent_65%)] blur-3xl" />
        <div className="relative">
          <p className="eyebrow mb-2">Your shelf</p>
          <h1 className="flex items-center gap-3 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            <LibraryBig className="h-8 w-8 text-emerald-400" />
            <span className="grad-kinetic">Library</span>
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Episodes you saved on this phone. They open even without internet.
          </p>
        </div>
      </div>

      {library.length === 0 ? (
        <div className="glass rounded-3xl p-8 text-center">
          <BookMarked className="mx-auto h-9 w-9 text-muted-foreground/60" />
          <p className="mt-3 font-semibold">Your shelf is empty</p>
          <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Open any story and tap <span className="font-semibold text-foreground">Save offline</span> under the
            episode — it lands here so you can read it in a taxi, in class, anywhere.
          </p>
          <Button
            onClick={() => navigate({ name: "list", category: "ALL" })}
            className="mt-4 btn-gold font-bold text-[#241604]"
          >
            Find a story to save
          </Button>
        </div>
      ) : (
        <>
          <p className="text-xs text-muted-foreground">
            {library.length} saved episode{library.length === 1 ? "" : "s"} · stored on this device
          </p>
          <div className="space-y-3">
            {library.map((item) => (
              <article key={item.key} className="glass glass-top rounded-2xl p-4">
                <div className="flex items-start gap-3.5">
                  <button
                    onClick={() => navigate({ name: "reader", id: item.seriesId, ep: item.ep })}
                    className="w-16 shrink-0 outline-none"
                    aria-label={`Open ${item.seriesTitle} episode ${item.ep}`}
                  >
                    <SeriesCover gradient={item.gradient} icon={item.icon as "flame"} letter={item.seriesTitle} />
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{item.seriesTitle}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          Episode {item.ep}: {item.epTitle}
                        </p>
                      </div>
                      <Badge variant="outline" className="shrink-0 border-emerald-500/40 text-[10px] text-emerald-500">
                        <WifiOff className="mr-1 h-2.5 w-2.5" /> Offline
                      </Badge>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground/90">
                      {item.body.replace(/\s+/g, " ").slice(0, 140)}…
                    </p>
                    <p className="mt-1.5 flex items-center gap-2 text-[11px] text-muted-foreground">
                      <Clock className="h-3 w-3" /> {item.minutes} min · saved{" "}
                      {new Date(item.savedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 border-t border-border/60 pt-3">
                  <Button
                    size="sm"
                    onClick={() => navigate({ name: "reader", id: item.seriesId, ep: item.ep })}
                    className="btn-gold h-8 rounded-full px-3.5 text-xs font-bold"
                  >
                    Read
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      downloadTxt(item);
                      toast({ title: "File downloading…", description: `${item.seriesTitle} — Episode ${item.ep} as .txt` });
                    }}
                    className="h-8 px-3 text-xs"
                  >
                    <Download className="mr-1.5 h-3.5 w-3.5" /> Download .txt
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      removeFromLibrary(item.key);
                      toast({ title: "Removed from your Library" });
                    }}
                    className="h-8 px-3 text-xs text-destructive hover:text-destructive"
                  >
                    <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Remove
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      <SponsoredLink />
    </div>
  );
}

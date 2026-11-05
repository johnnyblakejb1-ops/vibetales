"use client";

import { useVibe } from "@/lib/store";
import { AppHeader, BottomNav, AppFooter } from "@/components/vibetales/shell";
import { HomeView } from "@/components/vibetales/home";
import { ListView, SeriesView } from "@/components/vibetales/series";
import { ReaderView } from "@/components/vibetales/reader";
import { JokesView } from "@/components/vibetales/jokes";
import { LibraryView } from "@/components/vibetales/library";
import { UnlockView } from "@/components/vibetales/unlock";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function App() {
  const view = useVibe((s) => s.view);
  const back = useVibe((s) => s.back);
  const history = useVibe((s) => s.history);

  const key =
    view.name === "reader"
      ? `reader-${view.id}-${view.ep}`
      : view.name === "series"
        ? `series-${view.id}`
        : view.name === "list"
          ? `list-${view.category}-${view.genre ?? "all"}`
          : view.name;

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <AppHeader />

      {history.length > 0 && view.name !== "home" && (
        <div className="mx-auto w-full max-w-5xl px-4 pt-3 md:hidden">
          <Button variant="ghost" size="sm" onClick={back} className="-ml-2 text-muted-foreground">
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
        </div>
      )}

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-28 pt-5 md:pb-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            {view.name === "home" && <HomeView />}
            {view.name === "list" && <ListView category={view.category} genre={view.genre} />}
            {view.name === "series" && <SeriesView id={view.id} />}
            {view.name === "reader" && <ReaderView id={view.id} ep={view.ep} />}
            {view.name === "jokes" && <JokesView />}
            {view.name === "library" && <LibraryView />}
            {view.name === "unlock" && <UnlockView />}
          </motion.div>
        </AnimatePresence>
      </main>

      <AppFooter />
      <BottomNav />
    </div>
  );
}

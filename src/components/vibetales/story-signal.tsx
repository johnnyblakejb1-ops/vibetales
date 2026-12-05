"use client";
// ============================================================
// StorySignal — a silent probe dropped into every reader page
// (tales, serials, shorts, series, episodes, classics). It sits
// there while the person reads and, when they leave the page,
// tells VibeBrain what they read, its genre/tags and how long
// they stayed. Long reads weigh more — that's how the brain
// learns the reader's dressing style before it ever shows them
// a dress. Renders nothing.
// ============================================================
import { useEffect, useRef } from "react";
import { trackStoryRead } from "@/lib/vibe-brain";

export function StorySignal({
  kind, title, genre, tags,
}: {
  kind: string;
  title: string;
  genre?: string;
  tags?: string[];
}) {
  const t0 = useRef<number>(0);
  const tagKey = tags?.join("|") ?? "";

  useEffect(() => {
    t0.current = Date.now();
    return () => {
      trackStoryRead({ kind, title, genre, tags: tagKey ? tagKey.split("|") : [], dwellMs: Date.now() - t0.current });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, title, genre, tagKey]);

  return null;
}

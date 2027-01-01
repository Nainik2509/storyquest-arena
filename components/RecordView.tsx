"use client";

import { useEffect } from "react";
import { useLearningStore } from "@/lib/store/useLearningStore";
import type { LibraryItem } from "@/lib/library";

/** Renders nothing: adds the opened material to the reading history. */
export function RecordView({ id, url, title, domain }: LibraryItem) {
  const recordView = useLearningStore((s) => s.recordView);

  useEffect(() => {
    recordView({ id, url, title, domain });
  }, [recordView, id, url, title, domain]);

  return null;
}

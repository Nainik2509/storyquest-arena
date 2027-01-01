"use client";

import { Icon } from "@/components/Icon";
import { useLearningStore } from "@/lib/store/useLearningStore";
import type { LibraryItem } from "@/lib/library";

export function BookmarkButton({ item, className = "" }: { item: LibraryItem; className?: string }) {
  const saved = useLearningStore((s) => s.saved.some((e) => e.id === item.id));
  const toggleSaved = useLearningStore((s) => s.toggleSaved);

  return (
    <button
      type="button"
      onClick={() => toggleSaved(item)}
      aria-pressed={saved}
      aria-label={saved ? "Remove from library" : "Save to library"}
      title={saved ? "Saved" : "Save to library"}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-transform duration-200 hover:scale-110 hover:text-accent active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${className}`}
    >
      <Icon name="bookmark" size={18} filled={saved} className={saved ? "text-accent" : ""} />
    </button>
  );
}

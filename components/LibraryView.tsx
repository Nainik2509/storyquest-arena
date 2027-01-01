"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useLearningStore } from "@/lib/store/useLearningStore";
import { SourceBadge } from "@/components/SourceBadge";
import { EmptyState } from "@/components/EmptyState";
import { Icon } from "@/components/Icon";
import { learnHref } from "@/lib/routes";
import type { LibraryItem } from "@/lib/library";

function EntryRow({ entry, action }: { entry: LibraryItem; action?: React.ReactNode }) {
  return (
    <li className="group flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3 transition-colors hover:border-accent/40">
      <Link
        href={learnHref(entry.url)}
        prefetch={false}
        className="flex min-w-0 flex-1 flex-col gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
      >
        <span className="truncate text-sm font-medium text-foreground transition-colors group-hover:text-accent">
          {entry.title}
        </span>
        <SourceBadge domain={entry.domain} faviconUrl={null} />
      </Link>
      {action}
    </li>
  );
}

/** False on the server and until the library has been read from `localStorage`. */
function useHasHydrated(): boolean {
  return useSyncExternalStore(
    (onChange) => useLearningStore.persist.onFinishHydration(onChange),
    () => useLearningStore.persist.hasHydrated(),
    () => false,
  );
}

/** Saved materials and reading history, both kept in this browser. */
export function LibraryView() {
  const hasHydrated = useHasHydrated();
  const saved = useLearningStore((s) => s.saved);
  const history = useLearningStore((s) => s.history);
  const removeSaved = useLearningStore((s) => s.removeSaved);
  const clearHistory = useLearningStore((s) => s.clearHistory);

  if (!hasHydrated) {
    return (
      <div className="animate-shimmer space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-14 rounded-lg bg-muted" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-10">
      <section aria-labelledby="saved-heading">
        <h2 id="saved-heading" className="mb-3 text-lg font-semibold tracking-tight text-foreground">
          Saved
        </h2>
        {saved.length === 0 ? (
          <EmptyState title="No saved materials yet" description="Bookmark materials to find them here later." />
        ) : (
          <ul className="stagger flex flex-col gap-2">
            {saved.map((entry) => (
              <EntryRow
                key={entry.id}
                entry={entry}
                action={
                  <button
                    type="button"
                    onClick={() => removeSaved(entry.id)}
                    aria-label={`Remove ${entry.title} from saved`}
                    className="shrink-0 rounded-full p-1.5 text-muted-foreground transition-transform duration-200 hover:scale-110 hover:text-credible-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Icon name="close" />
                  </button>
                }
              />
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="history-heading">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="history-heading" className="text-lg font-semibold tracking-tight text-foreground">
            Recently viewed
          </h2>
          {history.length > 0 ? (
            <button
              type="button"
              onClick={clearHistory}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
            >
              Clear
            </button>
          ) : null}
        </div>
        {history.length === 0 ? (
          <EmptyState title="No reading history" description="Materials you open will appear here." />
        ) : (
          <ul className="stagger flex flex-col gap-2">
            {history.map((entry) => (
              <EntryRow key={entry.id} entry={entry} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

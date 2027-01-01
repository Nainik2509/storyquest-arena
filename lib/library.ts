import type { LearningResult } from "@/lib/types";

/** The few fields the browser library keeps about a result. */
export type LibraryItem = Pick<LearningResult, "id" | "url" | "title" | "domain">;

/**
 * Copy only those fields. Pass this, not the whole result, to client components:
 * every prop they receive is serialized into the page.
 */
export function toLibraryItem({ id, url, title, domain }: LibraryItem): LibraryItem {
  return { id, url, title, domain };
}

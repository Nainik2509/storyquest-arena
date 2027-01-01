/** Every internal URL with parameters is built here. */
import { encodeId } from "@/lib/id";
import type { DifficultyLevel, Subject } from "@/lib/types";

export interface SearchFilters {
  q?: string;
  subject?: Subject | null;
  difficulty?: DifficultyLevel | null;
  trusted?: boolean;
}

export function searchHref({ q, subject, difficulty, trusted }: SearchFilters): string {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (subject) params.set("subject", subject);
  if (difficulty) params.set("difficulty", difficulty);
  if (trusted) params.set("trusted", "1");
  return `/search?${params.toString()}`;
}

export function learnHref(url: string): string {
  return `/learn/${encodeId(url)}`;
}

export function topicHref(subject: Subject): string {
  return `/topics/${subject}`;
}

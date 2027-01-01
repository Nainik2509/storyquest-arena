/**
 * App-facing DTOs. These are the only shapes the client should ever see.
 * Raw Exa payloads (see `lib/api/types.ts`) are normalized into these.
 */

/** Top-level subject areas the platform organizes content into. */
export type Subject =
  | "science"
  | "technology"
  | "history"
  | "business"
  | "health"
  | "education";

/** Reading depth, inferred from source signals (see `lib/difficulty.ts`). */
export type DifficultyLevel = "beginner" | "intermediate" | "advanced";

/** How much we trust a source, derived from Exa signals. */
export type CredibilityTier = "high" | "medium" | "low";

export interface SourceCredibility {
  tier: CredibilityTier;
  /** 0-100 composite score. */
  score: number;
  /** Short human-readable reasons behind the tier. */
  reasons: string[];
}

/** A normalized learning material shown on cards and in lists. */
export interface LearningResult {
  id: string;
  url: string;
  title: string;
  domain: string;
  /** Short human-readable snippet (from summary or first highlight). */
  snippet: string;
  publishedDate: string | null;
  author: string | null;
  faviconUrl: string | null;
  credibility: SourceCredibility;
  difficulty: DifficultyLevel;
}

/** A subject grouping for the trending/recommended dashboard. */
export interface TrendingSubject {
  subject: Subject;
  label: string;
  results: LearningResult[];
}

/** AI-generated explanation with verifiable citations. */
export interface Explanation {
  text: string;
  citations: LearningResult[];
}

/** A next-step topic for deeper exploration. */
export interface Subtopic {
  title: string;
  query: string;
}

/** Standard error envelope returned by every route on failure. */
export interface ApiError {
  error: { code: string; message: string };
}

export interface SuggestResponse {
  suggestions: string[];
}

export interface ContentResponse {
  result: LearningResult;
  /** Full readable text (markdown), only fetched in the reader. */
  text: string;
}

export interface AnswerResponse {
  explanation: Explanation;
}

export interface FollowupResponse {
  subtopics: Subtopic[];
  materials: LearningResult[];
}

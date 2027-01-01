/**
 * Raw provider response shapes for the Exa AI API.
 * These mirror what Exa returns on the wire and must never leak to the client.
 * Normalize them into app DTOs (see `lib/types.ts`) via `lib/exa/normalize.ts`.
 */

/** Exa search strategies. `auto` is the balanced default; `fast` powers suggestions. */
export type ExaSearchType = "auto" | "fast" | "keyword" | "neural";

/** Known Exa content categories used for curation/filtering. */
export type ExaCategory =
  | "company"
  | "research paper"
  | "news"
  | "pdf"
  | "github"
  | "tweet"
  | "personal site"
  | "linkedin profile"
  | "financial report";

export interface ExaContentsOptions {
  text?: boolean | { maxCharacters?: number; includeHtmlTags?: boolean };
  highlights?: boolean | { query?: string; numSentences?: number; highlightsPerUrl?: number };
  summary?: boolean | { query?: string };
}

export interface ExaSearchRequest {
  query: string;
  type?: ExaSearchType;
  numResults?: number;
  category?: ExaCategory;
  includeDomains?: string[];
  excludeDomains?: string[];
  startPublishedDate?: string;
  endPublishedDate?: string;
  contents?: ExaContentsOptions;
}

export interface ExaContentsRequest {
  urls?: string[];
  ids?: string[];
  text?: ExaContentsOptions["text"];
  highlights?: ExaContentsOptions["highlights"];
  summary?: ExaContentsOptions["summary"];
}

export interface ExaAnswerRequest {
  query: string;
  text?: boolean;
  stream?: boolean;
}

/** A single Exa result item, shared across search/contents/answer citations. */
export interface ExaResult {
  id?: string;
  url: string;
  title?: string | null;
  publishedDate?: string | null;
  author?: string | null;
  score?: number;
  text?: string;
  highlights?: string[];
  highlightScores?: number[];
  summary?: string;
  favicon?: string | null;
}

export interface ExaSearchResponse {
  requestId?: string;
  results: ExaResult[];
}

export interface ExaContentsResponse {
  requestId?: string;
  results: ExaResult[];
}

export interface ExaAnswerResponse {
  answer: string;
  citations?: ExaResult[];
}

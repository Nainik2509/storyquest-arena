import type { ExaResult } from "@/lib/api/types";
import type { LearningResult } from "@/lib/types";
import { domainFromUrl, scoreCredibility } from "@/lib/credibility";
import { inferDifficulty } from "@/lib/difficulty";

/** Stable id for a result: prefer Exa id, fall back to the URL. */
function resultId(raw: ExaResult): string {
  return raw.id && raw.id.length > 0 ? raw.id : raw.url;
}

function firstNonEmpty(...values: (string | null | undefined)[]): string {
  for (const value of values) {
    if (value && value.trim().length > 0) return value.trim();
  }
  return "";
}

function buildSnippet(raw: ExaResult): string {
  const fromSummary = firstNonEmpty(raw.summary);
  if (fromSummary) return fromSummary;
  const fromHighlight = raw.highlights?.find((h) => h.trim().length > 0);
  if (fromHighlight) return fromHighlight.trim();
  return firstNonEmpty(raw.text).slice(0, 240);
}

/** Map a raw Exa result to a client-safe learning result DTO. */
export function normalizeResult(raw: ExaResult): LearningResult {
  const domain = domainFromUrl(raw.url);
  const title = firstNonEmpty(raw.title, domain, raw.url);
  const snippetSource = firstNonEmpty(raw.summary, raw.highlights?.[0], raw.text);

  return {
    id: resultId(raw),
    url: raw.url,
    title,
    domain,
    snippet: buildSnippet(raw),
    publishedDate: raw.publishedDate ?? null,
    author: raw.author ?? null,
    faviconUrl: raw.favicon ?? null,
    credibility: scoreCredibility({
      url: raw.url,
      author: raw.author,
      publishedDate: raw.publishedDate,
      highlightScores: raw.highlightScores,
    }),
    difficulty: inferDifficulty({ url: raw.url, title: raw.title, text: snippetSource }),
  };
}

/** Normalize and drop results that lack a usable URL/title. */
export function normalizeResults(raw: ExaResult[]): LearningResult[] {
  const seen = new Set<string>();
  const out: LearningResult[] = [];
  for (const item of raw) {
    if (!item.url) continue;
    const normalized = normalizeResult(item);
    if (seen.has(normalized.id)) continue;
    seen.add(normalized.id);
    out.push(normalized);
  }
  return out;
}

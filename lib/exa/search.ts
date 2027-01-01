import type { ExaSearchRequest } from "@/lib/api/types";
import type { DifficultyLevel, LearningResult, Subject } from "@/lib/types";
import { exaSearch } from "@/lib/api/exa";
import { normalizeResults } from "@/lib/exa/normalize";
import { allTrustedDomains, getSubjectConfig } from "@/lib/config/categories";
import { TTL, cacheKey, getOrSet } from "@/lib/cache";

const MAX_RESULTS = 12;

export interface SearchParams {
  query: string;
  subject: Subject | null;
  difficulty: DifficultyLevel | null;
  trustedOnly: boolean;
}

/**
 * Core topic search. Used by the search and topic pages. Cached by normalized params.
 */
export async function runSearch(params: SearchParams): Promise<LearningResult[]> {
  const { query, subject, difficulty, trustedOnly } = params;
  const subjectConfig = subject ? getSubjectConfig(subject) : undefined;
  const key = cacheKey("search", { query, subject, difficulty, trustedOnly });

  return getOrSet<LearningResult[]>(key, TTL.search, async () => {
    const request: ExaSearchRequest = {
      query,
      type: "auto",
      numResults: MAX_RESULTS,
      contents: { highlights: { query, numSentences: 2 }, summary: { query } },
    };
    if (subjectConfig?.preferredCategory) request.category = subjectConfig.preferredCategory;
    if (trustedOnly) {
      request.includeDomains = subjectConfig ? subjectConfig.trustedDomains : allTrustedDomains();
    }

    const raw = await exaSearch(request);
    const normalized = normalizeResults(raw.results);
    return difficulty ? normalized.filter((r) => r.difficulty === difficulty) : normalized;
  });
}

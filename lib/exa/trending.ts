import type { TrendingSubject } from "@/lib/types";
import { exaSearch } from "@/lib/api/exa";
import { normalizeResults } from "@/lib/exa/normalize";
import { SUBJECTS } from "@/lib/config/categories";
import { TTL, getOrSet } from "@/lib/cache";

const PER_SUBJECT = 4;

/**
 * Build the categorized trending/recommended dashboard by running each subject's
 * curated evergreen query in parallel. Individual subject failures are skipped so
 * a single upstream hiccup never blanks the whole dashboard. Heavily cached.
 */
export async function getTrending(): Promise<TrendingSubject[]> {
  return getOrSet<TrendingSubject[]>("trending:all", TTL.trending, async () => {
    const settled = await Promise.allSettled(
      SUBJECTS.map(async (config) => {
        const raw = await exaSearch({
          query: config.trendingQuery,
          type: "auto",
          numResults: PER_SUBJECT + 3,
          ...(config.preferredCategory ? { category: config.preferredCategory } : {}),
          contents: { highlights: { query: config.trendingQuery, numSentences: 1 }, summary: true },
        });
        const results = normalizeResults(raw.results)
          .sort((a, b) => b.credibility.score - a.credibility.score)
          .slice(0, PER_SUBJECT);
        return { subject: config.subject, label: config.label, results } satisfies TrendingSubject;
      }),
    );

    const subjects = settled
      .filter((r): r is PromiseFulfilledResult<TrendingSubject> => r.status === "fulfilled")
      .map((r) => r.value)
      .filter((s) => s.results.length > 0);

    // Throwing keeps a total outage out of the cache, so the next request retries.
    if (subjects.length === 0) throw new Error("No trending subjects could be loaded");
    return subjects;
  });
}

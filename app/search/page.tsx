import { Suspense } from "react";
import type { Metadata } from "next";
import { SearchBar } from "@/components/SearchBar";
import { CategoryChips } from "@/components/CategoryChips";
import { TrustedToggle } from "@/components/TrustedToggle";
import { ExplanationPanel } from "@/components/ExplanationPanel";
import { ResultList } from "@/components/ResultList";
import { SkeletonGrid } from "@/components/SkeletonCard";
import { EmptyState } from "@/components/EmptyState";
import { runSearch, type SearchParams } from "@/lib/exa/search";
import { isSubject } from "@/lib/config/categories";
import { isDifficulty } from "@/lib/difficulty";
import { NOINDEX } from "@/lib/seo";
import type { LearningResult } from "@/lib/types";

interface SearchPageProps {
  searchParams: Promise<{ q?: string; subject?: string; difficulty?: string; trusted?: string }>;
}

function parseParams(raw: Awaited<SearchPageProps["searchParams"]>): SearchParams {
  return {
    query: (raw.q ?? "").trim(),
    subject: raw.subject && isSubject(raw.subject) ? raw.subject : null,
    difficulty: raw.difficulty && isDifficulty(raw.difficulty) ? raw.difficulty : null,
    trustedOnly: raw.trusted === "1",
  };
}

export async function generateMetadata({ searchParams }: SearchPageProps): Promise<Metadata> {
  const { query } = parseParams(await searchParams);
  return { title: query ? `${query} — Search` : "Search", robots: NOINDEX };
}

async function ResultsSection({ params }: { params: SearchParams }) {
  let results: LearningResult[] = [];
  let failed = false;
  try {
    results = await runSearch(params);
  } catch {
    failed = true;
  }

  if (failed) {
    return (
      <EmptyState
        title="Search is unavailable"
        description="We couldn't reach the search service. Please try again in a moment."
      />
    );
  }
  if (results.length === 0) {
    return (
      <EmptyState
        title="No results found"
        description="Try a broader query, a different subject, or turn off the trusted-sources filter."
      />
    );
  }
  return <ResultList results={results} />;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = parseParams(await searchParams);
  const { query, subject, difficulty, trustedOnly } = params;
  const filters = { q: query, subject, difficulty, trusted: trustedOnly };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="sr-only">{query ? `Search results for ${query}` : "Search"}</h1>

      <div className="mx-auto mb-6 max-w-2xl">
        <SearchBar key={query} size="compact" filters={filters} />
      </div>

      <div className="mb-6 flex flex-col gap-4">
        <CategoryChips filters={filters} />
        <div className="flex items-center justify-between">
          {query ? (
            <p className="text-sm text-muted-foreground">
              Results for <span className="font-medium text-foreground">{query}</span>
            </p>
          ) : (
            <span />
          )}
          <TrustedToggle filters={filters} />
        </div>
      </div>

      {!query ? (
        <EmptyState
          title="Search for a topic to begin"
          description="Type a subject or question above, or pick a category to explore."
        />
      ) : (
        <div className="flex flex-col gap-6">
          <ExplanationPanel topic={query} />
          <Suspense key={JSON.stringify(params)} fallback={<SkeletonGrid count={6} />}>
            <ResultsSection params={params} />
          </Suspense>
        </div>
      )}
    </main>
  );
}

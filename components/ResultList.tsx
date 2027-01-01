import type { LearningResult } from "@/lib/types";
import { ResultCard } from "@/components/ResultCard";

export function ResultList({ results }: { results: LearningResult[] }) {
  return (
    <div className="stagger grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {results.map((result) => (
        <ResultCard key={result.id} result={result} />
      ))}
    </div>
  );
}

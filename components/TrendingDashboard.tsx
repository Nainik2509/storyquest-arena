import Link from "next/link";
import type { TrendingSubject } from "@/lib/types";
import { TopicCard } from "@/components/TopicCard";
import { topicHref } from "@/lib/routes";

export function TrendingDashboard({ subjects }: { subjects: TrendingSubject[] }) {
  return (
    <div className="flex flex-col gap-10">
      {subjects.map((group) => (
        <section key={group.subject} aria-labelledby={`subject-${group.subject}`}>
          <div className="mb-3 flex items-center justify-between">
            <h3 id={`subject-${group.subject}`} className="text-lg font-semibold tracking-tight text-foreground">
              {group.label}
            </h3>
            <Link
              href={topicHref(group.subject)}
              className="text-sm text-accent transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
            >
              Explore <span className="sr-only">{group.label}</span>
            </Link>
          </div>
          <div className="stagger grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {group.results.map((result) => (
              <TopicCard key={result.id} result={result} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

import Link from "next/link";
import type { LearningResult } from "@/lib/types";
import { SourceBadge } from "@/components/SourceBadge";
import { CredibilityMeter } from "@/components/CredibilityMeter";
import { DifficultyTag } from "@/components/DifficultyTag";
import { learnHref } from "@/lib/routes";

export function TopicCard({ result }: { result: LearningResult }) {
  return (
    <Link
      href={learnHref(result.url)}
      prefetch={false}
      data-theme-surface
      className="group flex h-full flex-col rounded-lg border border-border bg-card p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <SourceBadge domain={result.domain} faviconUrl={result.faviconUrl} />
      <h4 className="mt-2 line-clamp-2 flex-1 text-sm font-medium leading-snug text-foreground transition-colors group-hover:text-accent">
        {result.title}
      </h4>
      <div className="mt-2 flex items-center gap-2">
        <DifficultyTag level={result.difficulty} />
        <CredibilityMeter credibility={result.credibility} />
      </div>
    </Link>
  );
}

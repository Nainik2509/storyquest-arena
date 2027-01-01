import Link from "next/link";
import type { LearningResult } from "@/lib/types";
import { Icon } from "@/components/Icon";
import { SourceBadge } from "@/components/SourceBadge";
import { CredibilityMeter } from "@/components/CredibilityMeter";
import { DifficultyTag } from "@/components/DifficultyTag";
import { BookmarkButton } from "@/components/BookmarkButton";
import { toLibraryItem } from "@/lib/library";
import { formatDate } from "@/lib/format";
import { learnHref } from "@/lib/routes";

export function ResultCard({ result }: { result: LearningResult }) {
  const date = formatDate(result.publishedDate);
  const readHref = learnHref(result.url);

  return (
    <article
      data-theme-surface
      className="group flex h-full flex-col rounded-xl border border-border bg-card p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-lg hover:shadow-black/5"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <SourceBadge domain={result.domain} faviconUrl={result.faviconUrl} />
        <BookmarkButton item={toLibraryItem(result)} className="-mr-1 -mt-1" />
      </div>

      <Link
        href={readHref}
        prefetch={false}
        className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <h3 className="line-clamp-2 text-base font-semibold leading-snug text-foreground transition-colors group-hover:text-accent">
          {result.title}
        </h3>
      </Link>

      <p className="mt-2 line-clamp-3 flex-1 text-sm text-muted-foreground">{result.snippet}</p>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <DifficultyTag level={result.difficulty} />
        <CredibilityMeter credibility={result.credibility} />
        {date ? <span className="text-xs text-muted-foreground">{date}</span> : null}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
        <Link
          href={readHref}
          prefetch={false}
          className="text-sm font-medium text-accent transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
        >
          Read &amp; learn
        </Link>
        <a
          href={result.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
        >
          Source
          <Icon name="external" size={12} />
        </a>
      </div>
    </article>
  );
}

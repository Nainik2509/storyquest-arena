import type { ContentResponse } from "@/lib/types";
import { Icon } from "@/components/Icon";
import { SourceBadge } from "@/components/SourceBadge";
import { CredibilityMeter } from "@/components/CredibilityMeter";
import { DifficultyTag } from "@/components/DifficultyTag";
import { BookmarkButton } from "@/components/BookmarkButton";
import { toLibraryItem } from "@/lib/library";
import { formatDate } from "@/lib/format";

function ReaderBody({ text, url }: { text: string; url: string }) {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  if (paragraphs.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        We couldn&apos;t extract a readable version of this material.{" "}
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
        >
          Read it at the source
        </a>
        .
      </p>
    );
  }

  return (
    <div className="space-y-4 text-[15px] leading-7 text-foreground/90">
      {paragraphs.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  );
}

export function ContentReader({ content }: { content: ContentResponse }) {
  const { result, text } = content;
  const date = formatDate(result.publishedDate);

  return (
    <article className="animate-fade-in-up mx-auto max-w-prose">
      <header className="mb-6 border-b border-border pb-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <SourceBadge domain={result.domain} faviconUrl={result.faviconUrl} />
          <BookmarkButton item={toLibraryItem(result)} />
        </div>
        <h1 className="text-2xl font-bold leading-tight tracking-tight text-foreground sm:text-3xl">
          {result.title}
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
          <DifficultyTag level={result.difficulty} />
          <CredibilityMeter credibility={result.credibility} />
          {result.author ? <span className="text-xs text-muted-foreground">By {result.author}</span> : null}
          {date ? <span className="text-xs text-muted-foreground">{date}</span> : null}
          <a
            href={result.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-accent transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
          >
            View original
            <Icon name="external" size={12} />
          </a>
        </div>
      </header>

      <ReaderBody text={text} url={result.url} />
    </article>
  );
}

"use client";

import type { AnswerResponse } from "@/lib/types";
import { SourceBadge } from "@/components/SourceBadge";
import { Icon } from "@/components/Icon";
import { usePostJson } from "@/lib/hooks/usePostJson";

function Paragraphs({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="space-y-3 text-sm leading-relaxed text-foreground/90">
      {blocks.map((block, i) => (
        <p key={i}>{block}</p>
      ))}
    </div>
  );
}

export function ExplanationPanel({ topic }: { topic: string }) {
  const { loading, data } = usePostJson<AnswerResponse>("/api/answer", { topic });
  const explanation = data?.explanation;

  if (!loading && !explanation) return null;

  return (
    <section
      data-theme-surface
      aria-label="AI overview"
      className="animate-fade-in rounded-2xl border border-border bg-card p-5 sm:p-6"
    >
      <div className="mb-3 flex items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-accent/10 text-accent">
          <Icon name="sparkle" size={15} />
        </span>
        <h2 className="text-sm font-semibold tracking-tight text-foreground">AI overview</h2>
      </div>

      {loading ? (
        <div className="animate-shimmer space-y-2" aria-live="polite" aria-busy="true">
          <div className="h-3 w-full rounded bg-muted" />
          <div className="h-3 w-full rounded bg-muted" />
          <div className="h-3 w-5/6 rounded bg-muted" />
          <div className="h-3 w-2/3 rounded bg-muted" />
        </div>
      ) : explanation ? (
        <>
          <Paragraphs text={explanation.text} />
          {explanation.citations.length > 0 ? (
            <div className="mt-4 border-t border-border pt-3">
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Sources</p>
              <ul className="flex flex-wrap gap-2">
                {explanation.citations.slice(0, 8).map((c) => (
                  <li key={c.id}>
                    <a
                      href={c.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 transition-colors hover:border-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <SourceBadge domain={c.domain} faviconUrl={c.faviconUrl} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </>
      ) : null}
    </section>
  );
}

"use client";

import Link from "next/link";
import type { FollowupResponse } from "@/lib/types";
import { ResultCard } from "@/components/ResultCard";
import { Collapsible } from "@/components/Collapsible";
import { Icon } from "@/components/Icon";
import { usePostJson } from "@/lib/hooks/usePostJson";
import { searchHref } from "@/lib/routes";

export function ExtendedLearning({ topic }: { topic: string }) {
  const { loading, data } = usePostJson<FollowupResponse>("/api/followup", { topic });

  if (loading) {
    return (
      <section aria-label="Continue learning" className="animate-shimmer space-y-3">
        <div className="h-5 w-40 rounded bg-muted" />
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-8 w-28 rounded-full bg-muted" />
          ))}
        </div>
      </section>
    );
  }

  if (!data || (data.subtopics.length === 0 && data.materials.length === 0)) return null;

  return (
    <section aria-label="Continue learning" className="animate-fade-in flex flex-col gap-4">
      <h2 className="text-lg font-semibold tracking-tight text-foreground">Continue learning</h2>

      {data.subtopics.length > 0 ? (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Related subtopics</p>
          <div className="flex flex-wrap gap-2">
            {data.subtopics.map((s) => (
              <Link
                key={s.query}
                href={searchHref({ q: s.query })}
                rel="nofollow"
                prefetch={false}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-sm text-muted-foreground transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {s.title}
                <Icon name="arrowRight" size={13} className="opacity-60" />
              </Link>
            ))}
          </div>
        </div>
      ) : null}

      {data.materials.length > 0 ? (
        <Collapsible title={`Supporting materials (${data.materials.length})`} defaultOpen>
          <div className="stagger grid grid-cols-1 gap-4 sm:grid-cols-2">
            {data.materials.map((m) => (
              <ResultCard key={m.id} result={m} />
            ))}
          </div>
        </Collapsible>
      ) : null}
    </section>
  );
}

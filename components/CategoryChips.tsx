import Link from "next/link";
import { SUBJECTS } from "@/lib/config/categories";
import { DIFFICULTIES, DIFFICULTY_LABELS } from "@/lib/difficulty";
import { searchHref, topicHref, type SearchFilters } from "@/lib/routes";

function chipClass(active: boolean): string {
  return `rounded-full border px-3.5 py-1.5 text-sm transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
    active
      ? "border-accent bg-accent text-accent-foreground"
      : "border-border bg-card text-muted-foreground hover:text-foreground hover:border-accent/40"
  }`;
}

/**
 * Subject and level chips. Without `filters` (home page) they link to topic
 * pages; with `filters` (search page) they toggle the current search.
 */
export function CategoryChips({ filters }: { filters?: SearchFilters }) {
  return (
    <div className="flex flex-col gap-3">
      <div className={`flex flex-wrap items-center gap-2 ${filters ? "" : "justify-center"}`}>
        {SUBJECTS.map(({ subject, label }) => {
          const active = filters?.subject === subject;
          const href = filters
            ? searchHref({ ...filters, q: filters.q || label, subject: active ? null : subject })
            : topicHref(subject);
          return (
            <Link
              key={subject}
              href={href}
              prefetch={filters ? false : undefined}
              className={chipClass(active)}
              aria-current={active ? "true" : undefined}
            >
              {label}
            </Link>
          );
        })}
      </div>

      {filters ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Level</span>
          {DIFFICULTIES.map((level) => {
            const active = filters.difficulty === level;
            return (
              <Link
                key={level}
                href={searchHref({ ...filters, difficulty: active ? null : level })}
                rel="nofollow"
                prefetch={false}
                className={chipClass(active)}
                aria-current={active ? "true" : undefined}
              >
                {DIFFICULTY_LABELS[level]}
              </Link>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

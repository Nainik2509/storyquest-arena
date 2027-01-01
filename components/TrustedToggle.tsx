"use client";

import { useRouter } from "next/navigation";
import { searchHref, type SearchFilters } from "@/lib/routes";

export function TrustedToggle({ filters }: { filters: SearchFilters }) {
  const router = useRouter();
  const active = filters.trusted === true;

  return (
    <button
      type="button"
      onClick={() => router.push(searchHref({ ...filters, trusted: !active }))}
      role="switch"
      aria-checked={active}
      className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span
        className={`relative h-4 w-7 rounded-full transition-colors ${active ? "bg-accent" : "bg-muted-foreground/30"}`}
        aria-hidden="true"
      >
        <span
          className={`absolute top-0.5 h-3 w-3 rounded-full bg-white transition-transform duration-200 ${active ? "translate-x-3.5" : "translate-x-0.5"}`}
        />
      </span>
      Trusted sources only
    </button>
  );
}

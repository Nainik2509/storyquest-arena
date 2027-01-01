/* eslint-disable @next/next/no-img-element */
import { faviconFor } from "@/lib/format";

interface SourceBadgeProps {
  domain: string;
  faviconUrl: string | null;
}

export function SourceBadge({ domain, faviconUrl }: SourceBadgeProps) {
  const src = faviconFor(domain, faviconUrl);
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
      {src ? (
        <img
          src={src}
          alt=""
          width={16}
          height={16}
          loading="lazy"
          className="h-4 w-4 shrink-0 rounded-sm"
        />
      ) : (
        <span className="h-4 w-4 shrink-0 rounded-sm bg-muted" aria-hidden="true" />
      )}
      <span className="truncate">{domain || "source"}</span>
    </span>
  );
}

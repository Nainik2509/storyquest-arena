function SkeletonCard() {
  return (
    <div className="animate-shimmer rounded-xl border border-border bg-card p-4" aria-hidden="true">
      <div className="mb-3 flex items-center gap-2">
        <div className="h-4 w-4 rounded-sm bg-muted" />
        <div className="h-3 w-24 rounded bg-muted" />
      </div>
      <div className="mb-2 h-4 w-3/4 rounded bg-muted" />
      <div className="mb-4 h-3 w-full rounded bg-muted" />
      <div className="mb-1 h-3 w-full rounded bg-muted" />
      <div className="h-3 w-2/3 rounded bg-muted" />
    </div>
  );
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

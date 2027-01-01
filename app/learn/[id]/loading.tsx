import { SkeletonGrid } from "@/components/SkeletonCard";

export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <div className="animate-shimmer mb-8 h-8 w-2/3 rounded bg-muted" />
      <SkeletonGrid count={3} />
    </main>
  );
}

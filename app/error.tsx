"use client";

import { ErrorState } from "@/components/ErrorState";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
      <ErrorState
        title="This page hit a snag"
        description="An unexpected error occurred while loading this page."
        onRetry={reset}
      />
    </main>
  );
}

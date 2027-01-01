import type { Metadata } from "next";
import { LibraryView } from "@/components/LibraryView";
import { NOINDEX } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Your library",
  description: "Materials you saved and recently viewed, stored in this browser.",
  robots: NOINDEX,
};

export default function LibraryPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="mb-6 text-2xl font-bold tracking-tight text-foreground">Your library</h1>
      <LibraryView />
    </main>
  );
}

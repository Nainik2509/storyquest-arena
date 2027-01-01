import { notFound } from "next/navigation";
import { decodeId } from "@/lib/id";

/**
 * Rejects bad ids above the `loading.tsx` boundary, so they get a real 404
 * status instead of a streamed 200.
 */
export default async function LearnLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  if (!decodeId((await params).id)) notFound();
  return children;
}

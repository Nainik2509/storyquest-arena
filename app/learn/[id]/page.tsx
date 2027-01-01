import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/exa/content";
import { decodeId } from "@/lib/id";
import { toLibraryItem } from "@/lib/library";
import { NOINDEX } from "@/lib/seo";
import { ContentReader } from "@/components/ContentReader";
import { RecordView } from "@/components/RecordView";
import { ExplanationPanel } from "@/components/ExplanationPanel";
import { ExtendedLearning } from "@/components/ExtendedLearning";
import { EmptyState } from "@/components/EmptyState";
import { Icon } from "@/components/Icon";
import type { ContentResponse } from "@/lib/types";

interface ReaderPageProps {
  params: Promise<{ id: string }>;
}

/** `null` means the content service failed. A bad id is a 404. */
async function loadContent({ params }: ReaderPageProps): Promise<ContentResponse | null> {
  const url = decodeId((await params).id);
  if (!url) notFound();
  try {
    return await getContent(url);
  } catch {
    return null;
  }
}

/** Never indexed: the text belongs to the original source. */
export async function generateMetadata(props: ReaderPageProps): Promise<Metadata> {
  const content = await loadContent(props);
  return { title: content?.result.title ?? "Learn", robots: NOINDEX };
}

export default async function ReaderPage(props: ReaderPageProps) {
  const content = await loadContent(props);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
      >
        <Icon name="arrowLeft" />
        Back
      </Link>

      {content ? (
        <>
          <RecordView {...toLibraryItem(content.result)} />
          <ContentReader content={content} />

          <div className="mx-auto mt-10 flex max-w-prose flex-col gap-8">
            <ExplanationPanel topic={content.result.title} />
            <ExtendedLearning topic={content.result.title} />
          </div>
        </>
      ) : (
        <EmptyState
          title="Couldn't load this material"
          description="The content service is unavailable right now. Please try again in a moment."
        />
      )}
    </main>
  );
}

import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryChips } from "@/components/CategoryChips";
import { EmptyState } from "@/components/EmptyState";
import { JsonLd } from "@/components/JsonLd";
import { ResultList } from "@/components/ResultList";
import { SUBJECTS, getSubjectConfig, isSubject, type SubjectConfig } from "@/lib/config/categories";
import { runSearch } from "@/lib/exa/search";
import { searchHref, topicHref } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";
import type { LearningResult } from "@/lib/types";

interface TopicPageProps {
  params: Promise<{ subject: string }>;
}

export const revalidate = 3600;
export const dynamicParams = false;

export function generateStaticParams() {
  return SUBJECTS.map(({ subject }) => ({ subject }));
}

async function loadConfig({ params }: TopicPageProps): Promise<SubjectConfig> {
  const { subject } = await params;
  const config = isSubject(subject) ? getSubjectConfig(subject) : undefined;
  if (!config) notFound();
  return config;
}

export async function generateMetadata(props: TopicPageProps): Promise<Metadata> {
  const { subject, label, description } = await loadConfig(props);
  return pageMetadata({
    title: `${label} learning materials`,
    description: `${description} Browse learning materials labelled by source credibility and difficulty level.`,
    path: topicHref(subject),
  });
}

export default async function TopicPage(props: TopicPageProps) {
  const { subject, label, description, trendingQuery, trustedDomains } = await loadConfig(props);
  const topic = label.toLowerCase();
  const trustedQuestion = `Which sources count as trusted for ${topic}?`;
  const trustedAnswer = `For ${topic}, the trusted sources are ${new Intl.ListFormat("en").format(trustedDomains)}. They score higher for credibility, and the "Trusted sources only" switch limits a ${topic} search to them.`;

  let results: LearningResult[] = [];
  try {
    results = await runSearch({ query: trendingQuery, subject, difficulty: null, trustedOnly: false });
  } catch {
    // Falls through to the empty state; search still works.
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "FAQPage",
              mainEntity: [
                {
                  "@type": "Question",
                  name: trustedQuestion,
                  acceptedAnswer: { "@type": "Answer", text: trustedAnswer },
                },
              ],
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
                { "@type": "ListItem", position: 2, name: label, item: absoluteUrl(topicHref(subject)) },
              ],
            },
            {
              "@type": "CollectionPage",
              name: `${label} learning materials`,
              description,
              url: absoluteUrl(topicHref(subject)),
              mainEntity: {
                "@type": "ItemList",
                itemListElement: results.map((result, i) => ({
                  "@type": "ListItem",
                  position: i + 1,
                  name: result.title,
                  url: result.url,
                })),
              },
            },
          ],
        }}
      />

      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{label}</span>
      </nav>

      <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{label} learning materials</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        {description} Each source below is labelled by credibility and difficulty level.{" "}
        <Link href={searchHref({ q: label, subject })} rel="nofollow" className="text-accent hover:underline">
          Search {topic} topics
        </Link>
        .
      </p>

      <div className="my-6">
        <h2 className="sr-only">Materials</h2>
        {results.length > 0 ? (
          <ResultList results={results} />
        ) : (
          <EmptyState title="Materials are unavailable right now" description="Please try again later." />
        )}
      </div>

      <section className="mt-10 max-w-2xl">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">{trustedQuestion}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{trustedAnswer}</p>
      </section>

      <nav aria-label="Other subjects" className="mt-10">
        <h2 className="mb-3 text-center text-lg font-semibold tracking-tight text-foreground">Explore other subjects</h2>
        <CategoryChips />
      </nav>
    </main>
  );
}

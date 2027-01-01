import { Suspense } from "react";
import type { Metadata } from "next";
import { SearchBar } from "@/components/SearchBar";
import { CategoryChips } from "@/components/CategoryChips";
import { TrendingDashboard } from "@/components/TrendingDashboard";
import { SkeletonGrid } from "@/components/SkeletonCard";
import { EmptyState } from "@/components/EmptyState";
import { JsonLd } from "@/components/JsonLd";
import { getTrending } from "@/lib/exa/trending";
import { FAQ } from "@/lib/faq";
import { pageMetadata } from "@/lib/seo";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, absoluteUrl } from "@/lib/site";
import type { TrendingSubject } from "@/lib/types";

/** Revalidate the trending dashboard hourly (matches the trending cache TTL). */
export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({ description: SITE_DESCRIPTION, path: "/" });

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: absoluteUrl("/"),
      logo: absoluteUrl("/apple-icon"),
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: absoluteUrl("/"),
      description: SITE_DESCRIPTION,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      mainEntity: FAQ.map(({ question, answer }) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    },
  ],
};

async function TrendingSection() {
  let subjects: TrendingSubject[] = [];
  try {
    subjects = await getTrending();
  } catch {
    // Falls through to the empty state; search still works.
  }

  if (subjects.length === 0) {
    return (
      <EmptyState
        title="Trending is unavailable right now"
        description="Search for a topic above to start learning."
      />
    );
  }
  return <TrendingDashboard subjects={subjects} />;
}

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <JsonLd data={STRUCTURED_DATA} />

      <section className="animate-fade-in-up flex flex-col items-center py-14 text-center sm:py-20">
        <h1 className="max-w-2xl text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
          Learn any topic from sources you can check
        </h1>
        <p className="mt-4 max-w-xl text-base text-muted-foreground sm:text-lg">{SITE_DESCRIPTION}</p>
        <div className="mt-8 w-full max-w-2xl">
          <SearchBar size="hero" />
        </div>
        <div className="mt-6 w-full max-w-3xl">
          <CategoryChips />
        </div>
      </section>

      <section className="pb-16">
        <h2 className="mb-6 text-xl font-semibold tracking-tight text-foreground">Trending &amp; recommended</h2>
        <Suspense fallback={<SkeletonGrid count={8} />}>
          <TrendingSection />
        </Suspense>
      </section>

      <section aria-labelledby="faq-heading" className="mx-auto max-w-2xl pb-20">
        <h2 id="faq-heading" className="mb-6 text-xl font-semibold tracking-tight text-foreground">
          How StoryQuest Arena works
        </h2>
        <div className="flex flex-col gap-6">
          {FAQ.map(({ question, answer }) => (
            <div key={question}>
              <h3 className="text-base font-semibold text-foreground">{question}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{answer}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

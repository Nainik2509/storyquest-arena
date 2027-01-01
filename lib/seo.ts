import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/site";

interface PageMetadataInput {
  /** Page title without the brand; the root layout template appends it. */
  title?: string;
  description: string;
  /** Canonical path, starting with "/". */
  path: string;
}

/** Metadata for an indexable page: canonical, Open Graph and Twitter stay in step. */
export function pageMetadata({ title, description, path }: PageMetadataInput): Metadata {
  const shareTitle = title ? `${title} · ${SITE_NAME}` : undefined;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_US",
      url: path,
      description,
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: SITE_NAME }],
      ...(shareTitle ? { title: shareTitle } : {}),
    },
    twitter: {
      card: "summary_large_image",
      description,
      images: ["/opengraph-image"],
      ...(shareTitle ? { title: shareTitle } : {}),
    },
  };
}

/** For search results, reader and library pages: crawlable links, not indexed. */
export const NOINDEX: Metadata["robots"] = { index: false, follow: true };

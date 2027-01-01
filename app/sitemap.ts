import type { MetadataRoute } from "next";
import { SUBJECTS } from "@/lib/config/categories";
import { topicHref } from "@/lib/routes";
import { absoluteUrl } from "@/lib/site";

/** Indexable pages only. */
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...SUBJECTS.map(({ subject }) => topicHref(subject))].map((path) => ({ url: absoluteUrl(path) }));
}

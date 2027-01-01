import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

/** Search and reader URLs are unbounded and each crawl costs an Exa call, so bots skip them. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/search", "/learn/"] },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}

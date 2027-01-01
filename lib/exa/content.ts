import type { ContentResponse } from "@/lib/types";
import { exaContents } from "@/lib/api/exa";
import { normalizeResult } from "@/lib/exa/normalize";
import { TTL, cacheKey, getOrSet } from "@/lib/cache";

/**
 * Fetch full readable content for a single URL. Used by the reader page.
 */
export async function getContent(url: string): Promise<ContentResponse> {
  const key = cacheKey("content", { url });
  return getOrSet<ContentResponse>(key, TTL.content, async () => {
    const raw = await exaContents({ urls: [url], text: { maxCharacters: 12_000 }, summary: true });
    const first = raw.results[0];
    if (!first) return { result: normalizeResult({ url }), text: "" };
    return { result: normalizeResult(first), text: first.text ?? "" };
  });
}

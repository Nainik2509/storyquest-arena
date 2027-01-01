import type { SuggestResponse } from "@/lib/types";
import { exaSearch } from "@/lib/api/exa";
import { TTL, cacheKey, getOrSet } from "@/lib/cache";
import { asString, errorResponse, readJson, toErrorResponse } from "@/lib/api/http";

export const runtime = "nodejs";

const MAX_SUGGESTIONS = 6;

/** Drop a trailing " | Site name" part. Hyphenated words ("Self-driving") stay whole. */
function cleanTitle(title: string): string {
  return title.replace(/\s+[|\-–—]\s+[^|\-–—]*$/, "").trim();
}

export async function POST(req: Request): Promise<Response> {
  const body = await readJson(req);
  if (!body) return errorResponse("bad_request", "Invalid JSON body", 400);

  const query = asString(body.query);
  if (!query || query.length < 2) {
    return Response.json({ suggestions: [] } satisfies SuggestResponse);
  }

  const key = cacheKey("suggest", { query: query.toLowerCase() });

  try {
    const suggestions = await getOrSet<string[]>(key, TTL.suggest, async () => {
      const raw = await exaSearch({ query, type: "fast", numResults: MAX_SUGGESTIONS + 4 });
      const seen = new Set<string>();
      const out: string[] = [];
      for (const result of raw.results) {
        const title = cleanTitle(result.title ?? "");
        const normalized = title.toLowerCase();
        if (title.length < 3 || title.length > 80 || seen.has(normalized)) continue;
        seen.add(normalized);
        out.push(title);
        if (out.length >= MAX_SUGGESTIONS) break;
      }
      return out;
    });

    return Response.json({ suggestions } satisfies SuggestResponse);
  } catch (err) {
    return toErrorResponse(err);
  }
}

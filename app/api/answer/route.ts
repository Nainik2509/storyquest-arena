import type { AnswerResponse, Explanation } from "@/lib/types";
import { exaAnswer } from "@/lib/api/exa";
import { normalizeResults } from "@/lib/exa/normalize";
import { TTL, cacheKey, getOrSet } from "@/lib/cache";
import { asString, errorResponse, readJson, toErrorResponse } from "@/lib/api/http";

export const runtime = "nodejs";

export async function POST(req: Request): Promise<Response> {
  const body = await readJson(req);
  if (!body) return errorResponse("bad_request", "Invalid JSON body", 400);

  const topic = asString(body.topic);
  if (!topic) return errorResponse("bad_request", "A 'topic' is required", 400);

  const key = cacheKey("answer", { topic });

  try {
    const explanation = await getOrSet<Explanation>(key, TTL.followup, async () => {
      const prompt = `Give a clear, comprehensive explanation of "${topic}" for a curious learner. Cover what it is, why it matters, and the key ideas someone should understand.`;
      const raw = await exaAnswer({ query: prompt, text: true });
      return {
        text: raw.answer,
        citations: normalizeResults(raw.citations ?? []),
      };
    });

    const payload: AnswerResponse = { explanation };
    return Response.json(payload);
  } catch (err) {
    return toErrorResponse(err);
  }
}

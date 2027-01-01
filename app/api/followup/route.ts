import type { FollowupResponse } from "@/lib/types";
import { buildFollowup } from "@/lib/exa/followup";
import { TTL, cacheKey, getOrSet } from "@/lib/cache";
import { asString, errorResponse, readJson, toErrorResponse } from "@/lib/api/http";

export const runtime = "nodejs";

export async function POST(req: Request): Promise<Response> {
  const body = await readJson(req);
  if (!body) return errorResponse("bad_request", "Invalid JSON body", 400);

  const topic = asString(body.topic);
  if (!topic) return errorResponse("bad_request", "A 'topic' is required", 400);

  try {
    const data = await getOrSet<FollowupResponse>(cacheKey("followup", { topic }), TTL.followup, () =>
      buildFollowup(topic),
    );
    return Response.json(data);
  } catch (err) {
    return toErrorResponse(err);
  }
}

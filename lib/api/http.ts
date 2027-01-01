import type { ApiError } from "@/lib/types";
import { ExaError } from "@/lib/api/exa";

/** Build a typed error JSON response. */
export function errorResponse(code: string, message: string, status: number): Response {
  return Response.json({ error: { code, message } } satisfies ApiError, { status });
}

/** Map any thrown value to a safe error response (never leak internals). */
export function toErrorResponse(err: unknown): Response {
  if (err instanceof ExaError) return errorResponse(err.code, err.message, err.status);
  return errorResponse("internal_error", "Something went wrong", 500);
}

/** Parse a JSON request body, returning `null` on malformed input. */
export async function readJson(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await req.json();
    if (typeof body !== "object" || body === null || Array.isArray(body)) return null;
    return body as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function asString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : null;
}

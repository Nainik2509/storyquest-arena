import type {
  ExaAnswerRequest,
  ExaAnswerResponse,
  ExaContentsRequest,
  ExaContentsResponse,
  ExaSearchRequest,
  ExaSearchResponse,
} from "@/lib/api/types";

/**
 * Server-only Exa AI client. Reads `EXA_API_KEY` and talks to the real API.
 * Never import this from client components — it would leak the secret.
 */

const EXA_BASE_URL = "https://api.exa.ai";
const DEFAULT_TIMEOUT_MS = 12_000;

/** Typed error so routes can map failures to a stable error envelope. */
export class ExaError extends Error {
  readonly code: string;
  readonly status: number;
  constructor(code: string, message: string, status = 502) {
    super(message);
    this.name = "ExaError";
    this.code = code;
    this.status = status;
  }
}

function getApiKey(): string {
  const key = process.env.EXA_API_KEY;
  if (!key || key.trim().length === 0 || key === "your_exa_api_key") {
    throw new ExaError("missing_api_key", "EXA_API_KEY is not configured", 500);
  }
  return key;
}

async function exaFetch<T>(path: string, body: unknown): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);

  let res: Response;
  try {
    res = await fetch(`${EXA_BASE_URL}${path}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": getApiKey(),
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof ExaError) throw err;
    const aborted = err instanceof DOMException && err.name === "AbortError";
    throw new ExaError(
      aborted ? "upstream_timeout" : "network_error",
      aborted ? "Exa request timed out" : "Could not reach Exa",
      504,
    );
  } finally {
    clearTimeout(timeout);
  }

  if (!res.ok) {
    // Log the provider detail; never send it to the browser.
    const detail = await res.text().catch(() => "");
    console.error(`Exa ${path} responded ${res.status}: ${detail.slice(0, 200)}`);
    throw new ExaError("upstream_error", `Exa responded ${res.status}`, 502);
  }

  return (await res.json()) as T;
}

export function exaSearch(req: ExaSearchRequest): Promise<ExaSearchResponse> {
  return exaFetch<ExaSearchResponse>("/search", req);
}

export function exaContents(req: ExaContentsRequest): Promise<ExaContentsResponse> {
  return exaFetch<ExaContentsResponse>("/contents", req);
}

export function exaAnswer(req: ExaAnswerRequest): Promise<ExaAnswerResponse> {
  return exaFetch<ExaAnswerResponse>("/answer", req);
}

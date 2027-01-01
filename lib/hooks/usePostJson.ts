"use client";

import { useEffect, useState } from "react";

/**
 * POST `body` to one of our API routes. Refetches when the body changes and does
 * nothing while `url` is `null`.
 *
 * - `data`: the response for the current body, `null` while loading or on failure.
 * - `lastData`: the latest response received, for lists that should not flicker.
 */
export function usePostJson<T>(url: string | null, body: Record<string, string>) {
  const payload = JSON.stringify(body);
  const [result, setResult] = useState<{ payload: string; data: T | null } | null>(null);

  useEffect(() => {
    if (!url) return;
    const controller = new AbortController();

    fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: payload,
      signal: controller.signal,
    })
      .then((res) => (res.ok ? (res.json() as Promise<T>) : null))
      .then((data) => setResult({ payload, data }))
      .catch(() => {
        if (!controller.signal.aborted) setResult({ payload, data: null });
      });

    return () => controller.abort();
  }, [url, payload]);

  const current = url && result?.payload === payload ? result : null;
  return {
    loading: url !== null && current === null,
    data: current?.data ?? null,
    lastData: result?.data ?? null,
  };
}

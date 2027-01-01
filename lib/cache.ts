/**
 * Minimal in-memory TTL cache with in-flight request de-duplication.
 * Deliberately swappable for Redis later: keep the `getOrSet` surface stable.
 *
 * Note: this lives in module scope, so it is per-server-instance. That is fine
 * for a single Node runtime and degrades gracefully across instances.
 */

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const store = new Map<string, CacheEntry<unknown>>();
const inflight = new Map<string, Promise<unknown>>();

/** Keys come from user input, so the store is capped to keep memory bounded. */
const MAX_ENTRIES = 500;

/** Common TTLs (ms). */
export const TTL = {
  suggest: 60_000,
  search: 5 * 60_000,
  content: 5 * 60_000,
  followup: 15 * 60_000,
  trending: 60 * 60_000,
} as const;

function readFresh<T>(key: string): T | undefined {
  const entry = store.get(key);
  if (!entry) return undefined;
  if (entry.expiresAt <= Date.now()) {
    store.delete(key);
    return undefined;
  }
  return entry.value as T;
}

/**
 * Return a cached value if fresh, otherwise run `producer` once (deduping
 * concurrent callers for the same key) and cache the result.
 */
export async function getOrSet<T>(key: string, ttlMs: number, producer: () => Promise<T>): Promise<T> {
  const cached = readFresh<T>(key);
  if (cached !== undefined) return cached;

  const existing = inflight.get(key) as Promise<T> | undefined;
  if (existing) return existing;

  const promise = (async () => {
    try {
      const value = await producer();
      // A Map iterates in insertion order, so the first key is the oldest.
      const oldest = store.size >= MAX_ENTRIES ? store.keys().next().value : undefined;
      if (oldest !== undefined) store.delete(oldest);
      store.set(key, { value, expiresAt: Date.now() + ttlMs });
      return value;
    } finally {
      inflight.delete(key);
    }
  })();

  inflight.set(key, promise);
  return promise;
}

/** Build a stable cache key from a prefix and an arbitrary params object. */
export function cacheKey(prefix: string, params: Record<string, unknown>): string {
  const normalized = Object.keys(params)
    .sort()
    .map((k) => `${k}=${JSON.stringify(params[k])}`)
    .join("&");
  return `${prefix}:${normalized}`;
}

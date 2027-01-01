/** Small presentation helpers shared across components. */

export function formatDate(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

/** Favicon via Google's public service, falling back to the source's own favicon. */
export function faviconFor(domain: string, provided: string | null): string | null {
  if (provided) return provided;
  if (!domain) return null;
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`;
}

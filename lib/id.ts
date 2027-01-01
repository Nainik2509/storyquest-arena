/**
 * URL-safe base64 so a source URL can travel inside one route segment (`/learn/[id]`).
 * Works the same on server and client.
 */

export function encodeId(url: string): string {
  const binary = String.fromCharCode(...new TextEncoder().encode(url));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Returns `null` unless the id decodes to an http(s) URL. */
export function decodeId(id: string): string | null {
  try {
    const binary = atob(id.replace(/-/g, "+").replace(/_/g, "/"));
    const url = new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)));
    const { protocol } = new URL(url);
    return protocol === "https:" || protocol === "http:" ? url : null;
  } catch {
    return null;
  }
}

/** Single source of truth for site identity. Metadata, sitemap, robots and llms.txt read from here. */

export const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/+$/, "");

export const SITE_NAME = "StoryQuest Arena";

export const SITE_TITLE = `${SITE_NAME} — Learn any topic from credible sources`;

export const SITE_DESCRIPTION =
  "Search any topic and get an AI overview with source links, plus learning materials labelled by credibility and difficulty. No sign-up needed.";

export function absoluteUrl(path: string): string {
  return new URL(path, `${SITE_URL}/`).toString();
}

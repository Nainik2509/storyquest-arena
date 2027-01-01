import { SUBJECTS } from "@/lib/config/categories";
import { FAQ } from "@/lib/faq";
import { topicHref } from "@/lib/routes";
import { SITE_DESCRIPTION, SITE_NAME, absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

export function GET(): Response {
  const body = [
    `# ${SITE_NAME}`,
    `> ${SITE_DESCRIPTION}`,
    "## Pages",
    [
      `- [Home](${absoluteUrl("/")}): search, trending materials and how it works`,
      ...SUBJECTS.map(
        ({ subject, label, description }) => `- [${label}](${absoluteUrl(topicHref(subject))}): ${description}`,
      ),
    ].join("\n"),
    "## How it works",
    ...FAQ.map(({ question, answer }) => `### ${question}\n\n${answer}`),
  ].join("\n\n");

  return new Response(`${body}\n`, { headers: { "content-type": "text/plain; charset=utf-8" } });
}

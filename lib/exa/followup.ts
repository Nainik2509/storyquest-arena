import type { FollowupResponse, LearningResult, Subtopic } from "@/lib/types";
import { exaAnswer, exaSearch } from "@/lib/api/exa";
import { normalizeResults } from "@/lib/exa/normalize";

const MAX_MATERIALS = 6;
const MAX_SUBTOPICS = 6;

/** Try to pull a JSON string array out of an LLM answer. */
function parseSubtopicTitles(answer: string): string[] {
  const match = answer.match(/\[[\s\S]*?\]/);
  if (!match) return [];
  try {
    const parsed: unknown = JSON.parse(match[0]);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((v): v is string => typeof v === "string" && v.trim().length > 0).map((v) => v.trim());
  } catch {
    return [];
  }
}

async function generateSubtopics(topic: string): Promise<Subtopic[]> {
  try {
    const prompt = `List exactly ${MAX_SUBTOPICS} focused subtopics someone should explore next to understand "${topic}" more deeply. Return ONLY a JSON array of short strings, no prose.`;
    const raw = await exaAnswer({ query: prompt });
    const titles = parseSubtopicTitles(raw.answer).slice(0, MAX_SUBTOPICS);
    return titles.map((title) => ({ title, query: `${title} (${topic})` }));
  } catch {
    return [];
  }
}

async function fetchMaterials(topic: string): Promise<LearningResult[]> {
  const raw = await exaSearch({
    query: `in-depth learning materials about ${topic}`,
    type: "auto",
    numResults: MAX_MATERIALS + 2,
    contents: { highlights: { query: topic, numSentences: 2 }, summary: { query: topic } },
  });
  return normalizeResults(raw.results).slice(0, MAX_MATERIALS);
}

/**
 * "Learn more" content: related subtopics plus supporting materials, fetched in
 * parallel. A subtopic failure still returns the materials.
 */
export async function buildFollowup(topic: string): Promise<FollowupResponse> {
  const [subtopics, materials] = await Promise.all([generateSubtopics(topic), fetchMaterials(topic)]);
  return { subtopics, materials };
}

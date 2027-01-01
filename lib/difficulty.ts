import type { DifficultyLevel } from "@/lib/types";
import { domainFromUrl } from "@/lib/credibility";

export const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export const DIFFICULTIES = Object.keys(DIFFICULTY_LABELS) as DifficultyLevel[];

export function isDifficulty(value: string): value is DifficultyLevel {
  return (DIFFICULTIES as string[]).includes(value);
}

/**
 * Heuristic difficulty inference from source signals. Difficulty is not returned
 * by Exa, so we approximate it from domain type, title cues, and reading level of
 * the available text. Cheap, deterministic, and good enough to label/filter.
 */

const ADVANCED_DOMAINS = ["arxiv.org", "nature.com", "science.org", "scholar.google", "acm.org", "ieee.org"];
const BEGINNER_DOMAINS = ["khanacademy.org", "britannica.com", "investopedia.com", "wikipedia.org", "byjus.com"];

const BEGINNER_CUES = ["introduction", "beginner", "basics", "explained", "guide", "for dummies", "101", "what is"];
const ADVANCED_CUES = ["advanced", "theorem", "proof", "framework", "empirical", "quantum", "derivation", "meta-analysis"];

export interface DifficultyInput {
  url: string;
  title?: string | null;
  /** Any text we have: summary, highlight, or body. */
  text?: string;
}

/** Approximate average words per sentence — a rough reading-complexity proxy. */
function avgWordsPerSentence(text: string): number {
  const sentences = text.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean);
  if (sentences.length === 0) return 0;
  const words = sentences.reduce((sum, s) => sum + s.split(/\s+/).filter(Boolean).length, 0);
  return words / sentences.length;
}

export function inferDifficulty(input: DifficultyInput): DifficultyLevel {
  const domain = domainFromUrl(input.url);
  const haystack = `${input.title ?? ""}`.toLowerCase();

  let score = 0; // negative -> beginner, positive -> advanced

  if (ADVANCED_DOMAINS.some((d) => domain.includes(d))) score += 2;
  if (BEGINNER_DOMAINS.some((d) => domain.includes(d))) score -= 2;
  if (domain.endsWith(".edu") || domain.endsWith(".ac.uk")) score += 1;

  if (BEGINNER_CUES.some((cue) => haystack.includes(cue))) score -= 2;
  if (ADVANCED_CUES.some((cue) => haystack.includes(cue))) score += 2;

  if (input.text && input.text.length > 120) {
    const complexity = avgWordsPerSentence(input.text);
    if (complexity >= 24) score += 1;
    else if (complexity > 0 && complexity <= 14) score -= 1;
  }

  if (score <= -2) return "beginner";
  if (score >= 2) return "advanced";
  return "intermediate";
}

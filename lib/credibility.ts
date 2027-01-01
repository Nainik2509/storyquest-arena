import type { CredibilityTier, SourceCredibility } from "@/lib/types";
import { allTrustedDomains } from "@/lib/config/categories";

/** High-trust domain suffixes (academic/government/reference). */
const HIGH_TRUST_SUFFIXES = [".edu", ".gov", ".ac.uk", ".gov.uk", ".int"];
const HIGH_TRUST_DOMAINS = new Set<string>([
  "arxiv.org",
  "nature.com",
  "science.org",
  "nih.gov",
  "who.int",
  "britannica.com",
  ...allTrustedDomains(),
]);

/** Domains that typically host user-generated or lower-editorial content. */
const LOW_TRUST_HINTS = ["medium.com", "blogspot.", "wordpress.com", "substack.com", "quora.com", "reddit.com"];

export function domainFromUrl(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export interface CredibilityInput {
  url: string;
  author?: string | null;
  publishedDate?: string | null;
  highlightScores?: number[];
}

/**
 * Compute a composite credibility score from signals available in an Exa result.
 * Pure and deterministic so it can run on server and be trusted by the client.
 */
export function scoreCredibility(input: CredibilityInput): SourceCredibility {
  const domain = domainFromUrl(input.url);
  const reasons: string[] = [];
  let score = 45; // neutral baseline

  const isHighTrust =
    HIGH_TRUST_DOMAINS.has(domain) || HIGH_TRUST_SUFFIXES.some((suffix) => domain.endsWith(suffix));
  const isLowTrust = LOW_TRUST_HINTS.some((hint) => domain.includes(hint));

  if (isHighTrust) {
    score += 35;
    reasons.push("Reputable academic, government, or reference source");
  } else if (isLowTrust) {
    score -= 15;
    reasons.push("User-generated or informal publisher");
  }

  if (input.author && input.author.trim().length > 0) {
    score += 8;
    reasons.push("Named author");
  }

  if (input.publishedDate) {
    const published = new Date(input.publishedDate).getTime();
    if (!Number.isNaN(published)) {
      const years = (Date.now() - published) / (365 * 24 * 60 * 60 * 1000);
      if (years <= 3) {
        score += 7;
        reasons.push("Recently published");
      } else if (years >= 12) {
        score -= 5;
        reasons.push("Older material");
      }
    }
  }

  const topHighlight = (input.highlightScores ?? []).reduce((max, s) => (s > max ? s : max), 0);
  if (topHighlight >= 0.6) {
    score += 5;
    reasons.push("Strong relevance to the topic");
  }

  score = Math.max(0, Math.min(100, Math.round(score)));

  let tier: CredibilityTier = "medium";
  if (score >= 72) tier = "high";
  else if (score < 45) tier = "low";

  if (reasons.length === 0) reasons.push("General web source");

  return { tier, score, reasons };
}

import type { Subject } from "@/lib/types";
import type { ExaCategory } from "@/lib/api/types";

/**
 * Subject curation config. This is the seam that later becomes a DB-backed CMS:
 * subjects, their labels, curated trending queries, preferred Exa category, and
 * domain allowlists all live here so routes and UI stay declarative.
 */
export interface SubjectConfig {
  subject: Subject;
  label: string;
  /** Short tagline for the dashboard. */
  description: string;
  /** Evergreen query used to populate the trending/recommended dashboard. */
  trendingQuery: string;
  /** Preferred Exa category to bias curation, when applicable. */
  preferredCategory?: ExaCategory;
  /** Domains that boost credibility / can drive a trusted-source filter. */
  trustedDomains: string[];
}

export const SUBJECTS: readonly SubjectConfig[] = [
  {
    subject: "science",
    label: "Science",
    description: "Physics, biology, chemistry, and the natural world.",
    trendingQuery: "important recent science discoveries explained for learners",
    preferredCategory: "research paper",
    trustedDomains: ["nature.com", "science.org", "scientificamerican.com", "quantamagazine.org", "nasa.gov"],
  },
  {
    subject: "technology",
    label: "Technology",
    description: "Software, AI, hardware, and the future of computing.",
    trendingQuery: "best explanations of modern technology and computer science concepts",
    preferredCategory: "news",
    trustedDomains: ["arstechnica.com", "wired.com", "developer.mozilla.org", "github.com", "arxiv.org"],
  },
  {
    subject: "history",
    label: "History",
    description: "People, events, and ideas that shaped the world.",
    trendingQuery: "well-sourced explanations of major historical events and periods",
    trustedDomains: ["britannica.com", "smithsonianmag.com", "worldhistory.org", "loc.gov"],
  },
  {
    subject: "business",
    label: "Business",
    description: "Economics, strategy, finance, and entrepreneurship.",
    trendingQuery: "clear introductions to business, economics, and finance concepts",
    preferredCategory: "news",
    trustedDomains: ["hbr.org", "economist.com", "investopedia.com", "mckinsey.com"],
  },
  {
    subject: "health",
    label: "Health",
    description: "Medicine, nutrition, fitness, and well-being.",
    trendingQuery: "evidence-based health and medicine explanations for general readers",
    preferredCategory: "research paper",
    trustedDomains: ["nih.gov", "who.int", "mayoclinic.org", "health.harvard.edu", "cdc.gov"],
  },
  {
    subject: "education",
    label: "Education",
    description: "Learning science, study skills, and teaching.",
    trendingQuery: "guides on how to learn effectively and study skills backed by research",
    trustedDomains: ["edutopia.org", "khanacademy.org", "ed.gov", "oecd.org"],
  },
] as const;

const SUBJECT_MAP = new Map<Subject, SubjectConfig>(SUBJECTS.map((s) => [s.subject, s]));

export function getSubjectConfig(subject: Subject): SubjectConfig | undefined {
  return SUBJECT_MAP.get(subject);
}

export function isSubject(value: string): value is Subject {
  return SUBJECT_MAP.has(value as Subject);
}

/** All trusted domains across subjects (used by the trusted-source filter). */
export function allTrustedDomains(): string[] {
  return [...new Set(SUBJECTS.flatMap((s) => s.trustedDomains))];
}

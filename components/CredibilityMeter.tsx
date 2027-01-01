import type { SourceCredibility } from "@/lib/types";

const TIER_LABEL = {
  high: "High credibility",
  medium: "Moderate credibility",
  low: "Unverified source",
} as const;

const TIER_COLOR = {
  high: "text-credible-high",
  medium: "text-credible-medium",
  low: "text-credible-low",
} as const;

const TIER_BARS = { high: 3, medium: 2, low: 1 } as const;

export function CredibilityMeter({ credibility }: { credibility: SourceCredibility }) {
  const { tier, reasons } = credibility;
  const filled = TIER_BARS[tier];

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium ${TIER_COLOR[tier]}`}
      title={`${TIER_LABEL[tier]} — ${reasons.join("; ")}`}
    >
      <span className="flex items-end gap-0.5" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={`w-1 rounded-sm ${i < filled ? "bg-current" : "bg-current/25"}`}
            style={{ height: `${(i + 1) * 3 + 2}px` }}
          />
        ))}
      </span>
      <span className="sr-only sm:not-sr-only">{TIER_LABEL[tier]}</span>
    </span>
  );
}

import { DIFFICULTY_LABELS } from "@/lib/difficulty";
import type { DifficultyLevel } from "@/lib/types";

const STYLES: Record<DifficultyLevel, string> = {
  beginner: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  intermediate: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  advanced: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
};

export function DifficultyTag({ level }: { level: DifficultyLevel }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${STYLES[level]}`}
      title={`${DIFFICULTY_LABELS[level]} difficulty`}
    >
      {DIFFICULTY_LABELS[level]}
    </span>
  );
}

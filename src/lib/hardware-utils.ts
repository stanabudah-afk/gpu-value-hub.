/**
 * Shared UI utility functions for all hardware categories.
 * Single source of truth — import from here, never define locally in pages/components.
 */

/** Brand indicator dot Tailwind colour class. */
export function getBrandDot(brand: string): string {
  if (brand === "NVIDIA") return "bg-green-500";
  if (brand === "AMD") return "bg-red-500";
  if (brand === "Intel") return "bg-blue-500";
  return "bg-gray-500";
}

/** Verdict badge Tailwind classes (text + background + border). */
export function getVerdictBadge(verdict: string): string {
  if (verdict === "Buy") return "text-green-400 bg-green-500/10 border-green-500/30";
  if (verdict === "Wait") return "text-yellow-400 bg-yellow-500/10 border-yellow-500/30";
  return "text-red-400 bg-red-500/10 border-red-500/30";
}

/** Score badge Tailwind classes (border-box style). Used in GPUCard and analysis header. */
export function getScoreColor(score: number): string {
  if (score >= 90) return "bg-green-500/20 text-green-400 border-green-500/30";
  if (score >= 80) return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
  return "bg-red-500/20 text-red-400 border-red-500/30";
}

/** Score bar fill Tailwind colour. Used in ScoreBar components. */
export function getScoreBarColor(score: number): string {
  if (score >= 90) return "bg-green-500";
  if (score >= 75) return "bg-yellow-500";
  return "bg-red-500";
}

/** Score number text Tailwind colour. Used alongside getScoreBarColor in labels. */
export function getScoreTextColor(score: number): string {
  if (score >= 90) return "text-green-400";
  if (score >= 75) return "text-yellow-400";
  return "text-red-400";
}

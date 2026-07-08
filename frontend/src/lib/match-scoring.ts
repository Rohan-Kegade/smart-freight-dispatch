import type { MatchFactorScores } from "@/types/match-assign"
import type { MatchingWeightKey, MatchingWeights } from "@/types/settings"

/**
 * Weighted sum of 0-100 per-factor scores against Settings → Matching Engine's configured
 * weights. Divides by the weights' own sum (not a hardcoded 100) so a not-yet-normalized
 * weight set still produces a sane 0-100 score instead of silently over/under-shooting.
 */
export function computeMatchScore(factors: MatchFactorScores, weights: MatchingWeights): number {
  const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0)
  if (totalWeight <= 0) return 0
  const weightedSum = (Object.keys(factors) as MatchingWeightKey[]).reduce((sum, key) => sum + factors[key] * weights[key], 0)
  return Math.max(0, Math.min(100, Math.round(weightedSum / totalWeight)))
}

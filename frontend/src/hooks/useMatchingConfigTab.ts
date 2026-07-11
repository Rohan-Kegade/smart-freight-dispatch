import { useCallback, useEffect, useState } from "react"
import i18n from "@/i18n"
import { useToast } from "@/hooks/useToast"
import { getSettings, updateMatchingConfig } from "@/services/settingsService"
import { defaultSettings } from "@/lib/mock-data/settings"
import { normalizeWeights, weightsSum } from "@/lib/settings-utils"
import type { HardConstraints, MatchingConfig, MatchingWeightKey } from "@/types/settings"

export function useMatchingConfigTab() {
  const { toast, showToast } = useToast()
  const [saved, setSaved] = useState<MatchingConfig | null>(null)
  const [form, setForm] = useState<MatchingConfig | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [constraintWarning, setConstraintWarning] = useState<keyof HardConstraints | null>(null)

  useEffect(() => {
    let alive = true
    getSettings().then((s) => {
      if (!alive) return
      setSaved(s.matching)
      setForm(s.matching)
      setLoading(false)
    })
    return () => {
      alive = false
    }
  }, [])

  const setWeight = useCallback((key: MatchingWeightKey, value: number) => {
    setForm((f) => (f ? { ...f, weights: { ...f.weights, [key]: value } } : f))
  }, [])

  const requestToggleConstraint = useCallback(
    (key: keyof HardConstraints) => {
      if (!form) return
      // Turning a hard constraint OFF is the high-impact direction — confirm it. Turning
      // one back ON is always safe to apply immediately.
      if (form.hardConstraints[key]) {
        setConstraintWarning(key)
      } else {
        setForm((f) => (f ? { ...f, hardConstraints: { ...f.hardConstraints, [key]: true } } : f))
      }
    },
    [form]
  )

  const cancelConstraintWarning = useCallback(() => setConstraintWarning(null), [])
  const confirmDisableConstraint = useCallback(() => {
    if (!constraintWarning) return
    setForm((f) => (f ? { ...f, hardConstraints: { ...f.hardConstraints, [constraintWarning]: false } } : f))
    setConstraintWarning(null)
  }, [constraintWarning])

  const setRecommendationCount = useCallback((n: number) => {
    setForm((f) => (f ? { ...f, recommendationCount: n } : f))
  }, [])

  const normalize = useCallback(() => {
    setForm((f) => (f ? { ...f, weights: normalizeWeights(f.weights) } : f))
  }, [])

  const resetToDefault = useCallback(() => {
    setForm({ weights: { ...defaultSettings.matching.weights }, hardConstraints: { ...defaultSettings.matching.hardConstraints }, recommendationCount: defaultSettings.matching.recommendationCount })
    showToast(i18n.t("↺ Reset to default weights", { ns: "settings" }))
  }, [showToast])

  const sum = form ? weightsSum(form.weights) : 100
  const sumOk = sum === 100
  const dirty = !!form && !!saved && JSON.stringify(form) !== JSON.stringify(saved)

  const save = useCallback(async () => {
    if (!form) return
    if (weightsSum(form.weights) !== 100) {
      showToast(i18n.t("⚠ Weights must sum to 100% — use Normalize or adjust manually", { ns: "settings" }))
      return
    }
    setSaving(true)
    try {
      const updated = await updateMatchingConfig(form)
      setSaved(updated)
      setForm(updated)
      showToast(i18n.t("✓ Matching configuration saved", { ns: "settings" }))
    } finally {
      setSaving(false)
    }
  }, [form, showToast])

  const cancel = useCallback(() => setForm(saved), [saved])

  return {
    toast,
    loading,
    form,
    sum,
    sumOk,
    dirty,
    saving,
    constraintWarning,
    setWeight,
    requestToggleConstraint,
    cancelConstraintWarning,
    confirmDisableConstraint,
    setRecommendationCount,
    normalize,
    resetToDefault,
    save,
    cancel,
  }
}

export type UseMatchingConfigTab = ReturnType<typeof useMatchingConfigTab>

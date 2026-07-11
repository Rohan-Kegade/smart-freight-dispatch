import { useCallback, useEffect, useState } from "react"
import i18n from "@/i18n"
import { useToast } from "@/hooks/useToast"
import { getSettings, updateComplianceThresholds } from "@/services/settingsService"
import { validateCompliance, type ComplianceErrors } from "@/lib/settings-utils"
import type { ComplianceThresholds } from "@/types/settings"

export function useComplianceTab() {
  const { toast, showToast } = useToast()
  const [saved, setSaved] = useState<ComplianceThresholds | null>(null)
  const [form, setForm] = useState<ComplianceThresholds | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [attempted, setAttempted] = useState(false)

  useEffect(() => {
    let alive = true
    getSettings().then((s) => {
      if (!alive) return
      setSaved(s.compliance)
      setForm(s.compliance)
      setLoading(false)
    })
    return () => {
      alive = false
    }
  }, [])

  const setField = useCallback(<K extends keyof ComplianceThresholds>(key: K, value: ComplianceThresholds[K]) => {
    setForm((f) => (f ? { ...f, [key]: value } : f))
  }, [])

  const errors: ComplianceErrors = form ? validateCompliance(form) : {}
  const dirty = !!form && !!saved && JSON.stringify(form) !== JSON.stringify(saved)

  const save = useCallback(async () => {
    if (!form) return
    setAttempted(true)
    if (Object.keys(validateCompliance(form)).length > 0) {
      showToast(i18n.t("⚠ Please fix the highlighted fields", { ns: "settings" }))
      return
    }
    setSaving(true)
    try {
      const updated = await updateComplianceThresholds(form)
      setSaved(updated)
      setForm(updated)
      showToast(i18n.t("✓ Compliance thresholds saved — applies across Vehicle Master, Driver Master and the schedule Gantts", { ns: "settings" }))
    } finally {
      setSaving(false)
    }
  }, [form, showToast])

  const cancel = useCallback(() => {
    setForm(saved)
    setAttempted(false)
  }, [saved])

  return { toast, loading, form, errors: attempted ? errors : {}, dirty, saving, setField, save, cancel }
}

export type UseComplianceTab = ReturnType<typeof useComplianceTab>

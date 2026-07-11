import { useCallback, useEffect, useState } from "react"
import i18n from "@/i18n"
import { useToast } from "@/hooks/useToast"
import { getSettings, updateUserPreferences } from "@/services/settingsService"
import type { UserPreferences } from "@/types/settings"

export function usePreferencesTab() {
  const { toast, showToast } = useToast()
  const [saved, setSaved] = useState<UserPreferences | null>(null)
  const [form, setForm] = useState<UserPreferences | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let alive = true
    getSettings().then((s) => {
      if (!alive) return
      setSaved(s.preferences)
      setForm(s.preferences)
      setLoading(false)
    })
    return () => {
      alive = false
    }
  }, [])

  const setField = useCallback(<K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => {
    setForm((f) => (f ? { ...f, [key]: value } : f))
  }, [])

  const dirty = !!form && !!saved && JSON.stringify(form) !== JSON.stringify(saved)

  const save = useCallback(async () => {
    if (!form) return
    setSaving(true)
    try {
      const updated = await updateUserPreferences(form)
      setSaved(updated)
      setForm(updated)
      showToast(i18n.t("✓ Preferences saved", { ns: "settings" }))
    } finally {
      setSaving(false)
    }
  }, [form, showToast])

  const cancel = useCallback(() => setForm(saved), [saved])

  return { toast, loading, form, dirty, saving, setField, save, cancel }
}

export type UsePreferencesTab = ReturnType<typeof usePreferencesTab>

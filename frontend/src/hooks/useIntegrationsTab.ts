import { useCallback, useEffect, useState } from "react"
import i18n from "@/i18n"
import { useToast } from "@/hooks/useToast"
import { getSettings, testIntegrationConnection, updateIntegrationConfig } from "@/services/settingsService"
import type { IntegrationConfig } from "@/types/settings"

type IntegrationKey = keyof IntegrationConfig

export function useIntegrationsTab() {
  const { toast, showToast } = useToast()
  const [saved, setSaved] = useState<IntegrationConfig | null>(null)
  const [form, setForm] = useState<IntegrationConfig | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [testing, setTesting] = useState<IntegrationKey | null>(null)
  const [revealed, setRevealed] = useState<Record<IntegrationKey, boolean>>({ aiVoice: false, maps: false, smsGateway: false })

  useEffect(() => {
    let alive = true
    getSettings().then((s) => {
      if (!alive) return
      setSaved(s.integrations)
      setForm(s.integrations)
      setLoading(false)
    })
    return () => {
      alive = false
    }
  }, [])

  const setProvider = useCallback((key: IntegrationKey, provider: string) => {
    setForm((f) => (f ? { ...f, [key]: { ...f[key], provider } } : f))
  }, [])

  const setApiKey = useCallback((key: IntegrationKey, apiKey: string) => {
    setForm((f) => (f ? { ...f, [key]: { ...f[key], apiKey, status: "not_connected" } } : f))
  }, [])

  const toggleReveal = useCallback((key: IntegrationKey) => {
    setRevealed((r) => ({ ...r, [key]: !r[key] }))
  }, [])

  const testConnection = useCallback(
    async (key: IntegrationKey) => {
      if (!form) return
      setTesting(key)
      try {
        await updateIntegrationConfig({ [key]: form[key] } as Partial<IntegrationConfig>)
        const result = await testIntegrationConnection(key)
        setForm((f) => (f ? { ...f, [key]: { ...f[key], status: result.status } } : f))
        setSaved((s) => (s ? { ...s, [key]: { ...s[key], status: result.status } } : s))
        showToast(
          result.status === "connected"
            ? i18n.t("✓ {{message}}", { ns: "settings", message: result.message })
            : i18n.t("⚠ {{message}}", { ns: "settings", message: result.message })
        )
      } finally {
        setTesting(null)
      }
    },
    [form, showToast]
  )

  const dirty = !!form && !!saved && JSON.stringify(form) !== JSON.stringify(saved)

  const save = useCallback(async () => {
    if (!form) return
    setSaving(true)
    try {
      const updated = await updateIntegrationConfig(form)
      setSaved(updated)
      setForm(updated)
      showToast(i18n.t("✓ Integration settings saved", { ns: "settings" }))
    } finally {
      setSaving(false)
    }
  }, [form, showToast])

  const cancel = useCallback(() => setForm(saved), [saved])

  return { toast, loading, form, dirty, saving, testing, revealed, setProvider, setApiKey, toggleReveal, testConnection, save, cancel }
}

export type UseIntegrationsTab = ReturnType<typeof useIntegrationsTab>

import { useCallback, useEffect, useState } from "react"
import i18n from "@/i18n"
import { useToast } from "@/hooks/useToast"
import { getSettings, updateNotificationConfig } from "@/services/settingsService"
import type { NotificationChannel, NotificationConfig, NotificationEventKey } from "@/types/settings"

export function useNotificationsTab() {
  const { toast, showToast } = useToast()
  const [saved, setSaved] = useState<NotificationConfig | null>(null)
  const [form, setForm] = useState<NotificationConfig | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let alive = true
    getSettings().then((s) => {
      if (!alive) return
      setSaved(s.notifications)
      setForm(s.notifications)
      setLoading(false)
    })
    return () => {
      alive = false
    }
  }, [])

  const toggleEventEnabled = useCallback((key: NotificationEventKey) => {
    setForm((f) => (f ? { ...f, events: f.events.map((e) => (e.key === key ? { ...e, enabled: !e.enabled } : e)) } : f))
  }, [])

  const toggleChannel = useCallback((key: NotificationEventKey, channel: NotificationChannel) => {
    setForm((f) =>
      f
        ? {
            ...f,
            events: f.events.map((e) =>
              e.key === key ? { ...e, channels: e.channels.includes(channel) ? e.channels.filter((c) => c !== channel) : [...e.channels, channel] } : e
            ),
          }
        : f
    )
  }, [])

  const setTemplate = useCallback((key: NotificationEventKey, template: string) => {
    setForm((f) => (f ? { ...f, events: f.events.map((e) => (e.key === key ? { ...e, template } : e)) } : f))
  }, [])

  const setDocumentExpiryLeadDays = useCallback((n: number) => {
    setForm((f) => (f ? { ...f, documentExpiryLeadDays: n } : f))
  }, [])

  const setDutyHourWarningLeadHours = useCallback((n: number) => {
    setForm((f) => (f ? { ...f, dutyHourWarningLeadHours: n } : f))
  }, [])

  const dirty = !!form && !!saved && JSON.stringify(form) !== JSON.stringify(saved)

  const save = useCallback(async () => {
    if (!form) return
    setSaving(true)
    try {
      const updated = await updateNotificationConfig(form)
      setSaved(updated)
      setForm(updated)
      showToast(i18n.t("✓ Notification settings saved", { ns: "settings" }))
    } finally {
      setSaving(false)
    }
  }, [form, showToast])

  const cancel = useCallback(() => setForm(saved), [saved])

  return { toast, loading, form, dirty, saving, toggleEventEnabled, toggleChannel, setTemplate, setDocumentExpiryLeadDays, setDutyHourWarningLeadHours, save, cancel }
}

export type UseNotificationsTab = ReturnType<typeof useNotificationsTab>

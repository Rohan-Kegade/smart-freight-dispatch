import { useCallback, useEffect, useState } from "react"
import i18n from "@/i18n"
import { useToast } from "@/hooks/useToast"
import { getSettings, updateCompany } from "@/services/settingsService"
import { errorMessage } from "@/services/apiClient"
import { validateCompanyProfile, type CompanyProfileErrors } from "@/lib/settings-utils"
import type { CompanyProfile } from "@/types/settings"

const MAX_LOGO_BYTES = 5 * 1024 * 1024

export function useCompanyProfileTab() {
  const { toast, showToast } = useToast()
  const [saved, setSaved] = useState<CompanyProfile | null>(null)
  const [form, setForm] = useState<CompanyProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [attempted, setAttempted] = useState(false)

  useEffect(() => {
    let alive = true
    getSettings().then((s) => {
      if (!alive) return
      setSaved(s.company)
      setForm(s.company)
      setLoading(false)
    })
    return () => {
      alive = false
    }
  }, [])

  const setField = useCallback(<K extends keyof CompanyProfile>(key: K, value: CompanyProfile[K]) => {
    setForm((f) => (f ? { ...f, [key]: value } : f))
  }, [])

  const onLogoFile = useCallback(
    (file: File) => {
      if (file.size > MAX_LOGO_BYTES) {
        showToast(i18n.t("⚠ Logo must be under 5MB", { ns: "settings" }))
        return
      }
      const reader = new FileReader()
      reader.onload = () => setField("logoUrl", String(reader.result))
      reader.readAsDataURL(file)
    },
    [setField, showToast]
  )

  const removeLogo = useCallback(() => setField("logoUrl", ""), [setField])

  const errors: CompanyProfileErrors = form ? validateCompanyProfile(form) : {}
  const dirty = !!form && !!saved && JSON.stringify(form) !== JSON.stringify(saved)

  const save = useCallback(async () => {
    if (!form) return
    setAttempted(true)
    if (Object.keys(validateCompanyProfile(form)).length > 0) {
      showToast(i18n.t("⚠ Please fix the highlighted fields", { ns: "settings" }))
      return
    }
    setSaving(true)
    try {
      const updated = await updateCompany(form)
      setSaved(updated)
      setForm(updated)
      showToast(i18n.t("✓ Company profile saved", { ns: "settings" }))
    } catch (err) {
      showToast(`⚠ ${errorMessage(err)}`)
    } finally {
      setSaving(false)
    }
  }, [form, showToast])

  const cancel = useCallback(() => {
    setForm(saved)
    setAttempted(false)
  }, [saved])

  return { toast, loading, form, errors: attempted ? errors : {}, dirty, saving, setField, onLogoFile, removeLogo, save, cancel }
}

export type UseCompanyProfileTab = ReturnType<typeof useCompanyProfileTab>

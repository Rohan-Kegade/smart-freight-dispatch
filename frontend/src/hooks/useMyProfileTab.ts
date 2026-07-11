import { useCallback, useEffect, useState } from "react"
import i18n from "@/i18n"
import { useToast } from "@/hooks/useToast"
import { useAuth } from "@/context/AuthContext"
import { changePassword as changePasswordRequest, updateMyProfile } from "@/services/authService"
import { errorMessage } from "@/services/apiClient"
import { validateChangePassword, validateMyProfile, type ChangePasswordErrors, type MyProfileErrors } from "@/lib/settings-utils"
import type { AuthUser } from "@/types/auth"

const MAX_AVATAR_BYTES = 5 * 1024 * 1024

export interface MyProfileForm {
  name: string
  email: string
  avatarUrl: string
}

function toForm(user: AuthUser): MyProfileForm {
  return { name: user.name, email: user.email, avatarUrl: user.avatarUrl }
}

export function useMyProfileTab() {
  const { user, updateUser } = useAuth()
  const { toast, showToast } = useToast()
  const [form, setForm] = useState<MyProfileForm | null>(user ? toForm(user) : null)
  const [saving, setSaving] = useState(false)
  const [attempted, setAttempted] = useState(false)

  useEffect(() => {
    if (user) setForm(toForm(user))
  }, [user])

  const setField = useCallback(<K extends keyof MyProfileForm>(key: K, value: MyProfileForm[K]) => {
    setForm((f) => (f ? { ...f, [key]: value } : f))
  }, [])

  const onAvatarFile = useCallback(
    (file: File) => {
      if (file.size > MAX_AVATAR_BYTES) {
        showToast(i18n.t("⚠ Photo must be under 5MB", { ns: "settings" }))
        return
      }
      const reader = new FileReader()
      reader.onload = () => setField("avatarUrl", String(reader.result))
      reader.readAsDataURL(file)
    },
    [setField, showToast]
  )

  const removeAvatar = useCallback(() => setField("avatarUrl", ""), [setField])

  const errors: MyProfileErrors = form ? validateMyProfile(form) : {}
  const dirty = !!form && !!user && JSON.stringify(form) !== JSON.stringify(toForm(user))

  const save = useCallback(async () => {
    if (!form) return
    setAttempted(true)
    if (Object.keys(validateMyProfile(form)).length > 0) {
      showToast(i18n.t("⚠ Please fix the highlighted fields", { ns: "settings" }))
      return
    }
    setSaving(true)
    try {
      const { user: updated } = await updateMyProfile(form)
      updateUser(updated)
      showToast(i18n.t("✓ Profile saved", { ns: "settings" }))
    } catch (err) {
      showToast(`⚠ ${errorMessage(err)}`)
    } finally {
      setSaving(false)
    }
  }, [form, showToast, updateUser])

  const cancel = useCallback(() => {
    if (user) setForm(toForm(user))
    setAttempted(false)
  }, [user])

  // Password change is a separate, immediately-submitted action — not staged with the
  // name/email/avatar fields above, since it has its own distinct success/failure semantics
  // (wrong current password) and clearing on success rather than becoming "saved" state.
  const [passwordForm, setPasswordForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" })
  const [passwordAttempted, setPasswordAttempted] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)

  const setPasswordField = useCallback((key: keyof typeof passwordForm, value: string) => {
    setPasswordForm((f) => ({ ...f, [key]: value }))
  }, [])

  const passwordErrors: ChangePasswordErrors = passwordAttempted ? validateChangePassword(passwordForm) : {}

  const changePassword = useCallback(async () => {
    setPasswordAttempted(true)
    if (Object.keys(validateChangePassword(passwordForm)).length > 0) {
      showToast(i18n.t("⚠ Please fix the highlighted fields", { ns: "settings" }))
      return
    }
    setChangingPassword(true)
    try {
      await changePasswordRequest(passwordForm.currentPassword, passwordForm.newPassword)
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" })
      setPasswordAttempted(false)
      showToast(i18n.t("✓ Password updated", { ns: "settings" }))
    } catch (err) {
      showToast(`⚠ ${errorMessage(err)}`)
    } finally {
      setChangingPassword(false)
    }
  }, [passwordForm, showToast])

  return {
    toast,
    loading: !form,
    form,
    errors: attempted ? errors : {},
    dirty,
    saving,
    setField,
    onAvatarFile,
    removeAvatar,
    save,
    cancel,
    role: user?.role ?? "",
    status: user?.status ?? "active",
    lastLogin: user?.lastLogin ?? null,
    passwordForm,
    passwordErrors,
    changingPassword,
    setPasswordField,
    changePassword,
  }
}

export type UseMyProfileTab = ReturnType<typeof useMyProfileTab>

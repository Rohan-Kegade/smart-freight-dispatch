import { useState } from "react"
import { User, X } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { SettingsSaveBar } from "@/components/settings/SettingsSaveBar"
import { ConfirmDialog } from "@/components/settings/ConfirmDialog"
import { formatLastLogin } from "@/lib/settings-utils"
import type { UseMyProfileTab } from "@/hooks/useMyProfileTab"

const inputClass = (hasError = false) =>
  cn("w-full rounded-[9px] border px-[11px] py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none", hasError ? "border-[var(--status-red-dot)] bg-[var(--status-red-bg)]" : "border-[var(--border-default)] bg-[var(--surface-card)]")

export function MyProfileTab({ tab }: { tab: UseMyProfileTab }) {
  const { t } = useTranslation("settings")
  const { t: tCommon } = useTranslation("common")
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [removeConfirmOpen, setRemoveConfirmOpen] = useState(false)
  if (tab.loading || !tab.form) return <div className="text-[13px] text-[var(--text-subtle)]">{tCommon("loading")}</div>
  const { form, errors, setField, onAvatarFile, removeAvatar } = tab

  return (
    <div className="flex flex-col gap-9">
      <div className="flex flex-col gap-7">
        <div>
          <h2 className="m-0 mb-1 text-[15px] font-bold text-[var(--text-heading)]">{t("My Profile")}</h2>
          <p className="m-0 text-[13px] text-[var(--text-muted)]">{t("Your personal account details — visible only to you and your admins.")}</p>
        </div>

        <div className="grid grid-cols-1 gap-5 min-[560px]:grid-cols-2">
          <div className="col-span-full">
            <label className="mb-[6px] block text-xs font-semibold text-[var(--text-body)]">{t("Profile Photo")}</label>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => form.avatarUrl && setLightboxOpen(true)}
                title={form.avatarUrl ? t("View photo") : undefined}
                className={cn(
                  "flex size-16 flex-shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--border-default)] bg-[var(--surface-sidebar)]",
                  form.avatarUrl && "cursor-pointer"
                )}
              >
                {form.avatarUrl ? <img src={form.avatarUrl} alt={t("Profile photo")} className="size-full object-cover" /> : <User className="size-6 text-[var(--text-subtle)]" strokeWidth={1.6} />}
              </button>
              <div className="flex flex-wrap gap-2">
                <label className="cursor-pointer rounded-[9px] border border-[var(--border-default)] bg-[var(--surface-card)] px-3.5 py-2 text-[12.5px] font-semibold text-[var(--text-body)] hover:bg-[var(--surface-page)]">
                  {form.avatarUrl ? t("Replace photo") : t("Upload photo")}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) onAvatarFile(file)
                      e.target.value = ""
                    }}
                  />
                </label>
                {form.avatarUrl && (
                  <button
                    type="button"
                    onClick={() => setRemoveConfirmOpen(true)}
                    className="rounded-[9px] border border-[var(--border-default)] bg-[var(--surface-card)] px-3.5 py-2 text-[12.5px] font-semibold text-[var(--status-red-fg)] hover:bg-[var(--status-red-bg)]"
                  >
                    {t("Remove photo")}
                  </button>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Full Name *")}</label>
            <input value={form.name} onChange={(e) => setField("name", e.target.value)} className={inputClass(!!errors.name)} />
            {errors.name && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{errors.name}</div>}
          </div>

          <div>
            <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Email *")}</label>
            <input value={form.email} onChange={(e) => setField("email", e.target.value)} className={inputClass(!!errors.email)} />
            {errors.email && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{errors.email}</div>}
          </div>

          <div>
            <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Role")}</label>
            <div className={cn(inputClass(), "text-[var(--text-muted)]")}>{tab.role}</div>
          </div>

          <div>
            <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Last Login")}</label>
            <div className={cn(inputClass(), "text-[var(--text-muted)]")}>{formatLastLogin(tab.lastLogin)}</div>
          </div>
        </div>

        <SettingsSaveBar dirty={tab.dirty} saving={tab.saving} onSave={tab.save} onCancel={tab.cancel} />
      </div>

      <div className="flex flex-col gap-4 border-t border-[var(--border-subtle)] pt-7">
        <div>
          <h2 className="m-0 mb-1 text-[15px] font-bold text-[var(--text-heading)]">{t("Change Password")}</h2>
          <p className="m-0 text-[13px] text-[var(--text-muted)]">{t("Update the password you use to sign in.")}</p>
        </div>

        <div className="grid grid-cols-1 gap-5 min-[560px]:grid-cols-2">
          <div className="col-span-full">
            <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Current Password *")}</label>
            <input
              type="password"
              value={tab.passwordForm.currentPassword}
              onChange={(e) => tab.setPasswordField("currentPassword", e.target.value)}
              className={inputClass(!!tab.passwordErrors.currentPassword)}
            />
            {tab.passwordErrors.currentPassword && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{tab.passwordErrors.currentPassword}</div>}
          </div>

          <div>
            <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("New Password *")}</label>
            <input
              type="password"
              value={tab.passwordForm.newPassword}
              onChange={(e) => tab.setPasswordField("newPassword", e.target.value)}
              className={inputClass(!!tab.passwordErrors.newPassword)}
            />
            {tab.passwordErrors.newPassword && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{tab.passwordErrors.newPassword}</div>}
          </div>

          <div>
            <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Confirm New Password *")}</label>
            <input
              type="password"
              value={tab.passwordForm.confirmPassword}
              onChange={(e) => tab.setPasswordField("confirmPassword", e.target.value)}
              className={inputClass(!!tab.passwordErrors.confirmPassword)}
            />
            {tab.passwordErrors.confirmPassword && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{tab.passwordErrors.confirmPassword}</div>}
          </div>
        </div>

        <div>
          <button
            type="button"
            disabled={tab.changingPassword}
            onClick={tab.changePassword}
            className="rounded-[10px] bg-[var(--status-blue-dot)] px-4 py-2.5 text-[13.5px] font-bold text-white shadow-sm hover:brightness-110 disabled:opacity-60"
          >
            {tab.changingPassword ? tCommon("saving") : t("Update Password")}
          </button>
        </div>
      </div>

      {lightboxOpen && form.avatarUrl && (
        <>
          <div className="animate-in fade-in fixed inset-0 z-[190] bg-[rgba(8,12,20,.7)] duration-150" onClick={() => setLightboxOpen(false)} />
          <div className="animate-in zoom-in-95 fixed top-1/2 left-1/2 z-[200] max-h-[80vh] max-w-[80vw] -translate-x-1/2 -translate-y-1/2 duration-150">
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              title={tCommon("close")}
              className="absolute -top-3.5 -right-3.5 flex size-8 items-center justify-center rounded-full bg-[var(--surface-card)] text-[var(--text-body)] shadow-[0_4px_16px_rgba(8,12,20,.25)] hover:text-[var(--status-red-fg)]"
            >
              <X className="size-4" strokeWidth={2.2} />
            </button>
            <img src={form.avatarUrl} alt={t("Profile photo")} className="max-h-[80vh] max-w-[80vw] rounded-xl bg-[var(--surface-card)] object-contain shadow-[0_24px_60px_rgba(8,12,20,.35)]" />
          </div>
        </>
      )}

      <ConfirmDialog
        open={removeConfirmOpen}
        title={t("Remove profile photo?")}
        message={t("This won't take effect until you save your changes.")}
        confirmLabel={tCommon("delete")}
        tone="danger"
        onConfirm={() => {
          removeAvatar()
          setRemoveConfirmOpen(false)
        }}
        onCancel={() => setRemoveConfirmOpen(false)}
      />
    </div>
  )
}

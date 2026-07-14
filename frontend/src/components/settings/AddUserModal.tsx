import { useState } from "react"
import { Check, ChevronDown, Copy, X } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import type { UseUsersRolesTab } from "@/hooks/useUsersRolesTab"

const inputClass = (hasError = false) =>
  cn("w-full rounded-[9px] border px-[11px] py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none", hasError ? "border-[var(--status-red-dot)] bg-[var(--status-red-bg)]" : "border-[var(--border-default)] bg-[var(--surface-card)]")

function CopyInviteLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false)
  const { t } = useTranslation("settings")

  return (
    <div className="rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-page)] p-3">
      <div className="mb-1.5 break-all font-mono text-[12px] text-[var(--text-body)]">{url}</div>
      <button
        onClick={() => {
          navigator.clipboard.writeText(url)
          setCopied(true)
          setTimeout(() => setCopied(false), 2000)
        }}
        className="inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-card)] px-2.5 py-1.5 text-[12px] font-bold text-[var(--text-body)] hover:bg-[var(--surface-page)]"
      >
        {copied ? <Check className="size-[13px]" strokeWidth={2.2} /> : <Copy className="size-[13px]" strokeWidth={1.8} />}
        {copied ? t("Copied") : t("Copy link")}
      </button>
    </div>
  )
}

export function AddUserModal({ tab }: { tab: UseUsersRolesTab }) {
  const { t } = useTranslation("settings")
  const { t: tCommon } = useTranslation("common")
  if (!tab.modalOpen) return null

  if (tab.inviteResult) {
    return (
      <>
        <div className="animate-in fade-in fixed inset-0 z-[170] bg-[rgba(8,12,20,.5)] duration-150" onClick={tab.closeModal} />
        <div className="animate-in zoom-in-95 fixed top-1/2 left-1/2 z-[180] w-[92vw] max-w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-[var(--surface-card)] shadow-[0_24px_60px_rgba(8,12,20,.3)] duration-150">
          <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-[22px] py-[18px]">
            <div className="text-[16px] font-extrabold tracking-tight">{t("Invite created")}</div>
            <button onClick={tab.closeModal} className="flex size-[30px] flex-shrink-0 items-center justify-center rounded-lg border-none bg-[var(--surface-page)] text-[var(--text-muted)]">
              <X className="size-[18px]" strokeWidth={2} />
            </button>
          </div>
          <div className="flex flex-col gap-3.5 px-[22px] py-5">
            <p className="m-0 text-[13px] text-[var(--text-body)]">
              {t("No email service is set up yet — share this link with")} <span className="font-semibold">{tab.inviteResult.email}</span> {t("directly so they can set a password.")}
            </p>
            <CopyInviteLink url={tab.inviteResult.inviteUrl} />
          </div>
          <div className="flex justify-end gap-[9px] border-t border-[var(--border-subtle)] px-[22px] py-3.5">
            <button
              onClick={tab.closeModal}
              className="rounded-[10px] border-none bg-[var(--status-blue-dot)] px-[18px] py-2.5 text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110"
            >
              {t("Done")}
            </button>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <div className="animate-in fade-in fixed inset-0 z-[170] bg-[rgba(8,12,20,.5)] duration-150" onClick={tab.closeModal} />
      <div className="animate-in zoom-in-95 fixed top-1/2 left-1/2 z-[180] w-[92vw] max-w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-[var(--surface-card)] shadow-[0_24px_60px_rgba(8,12,20,.3)] duration-150">
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-[22px] py-[18px]">
          <div className="text-[16px] font-extrabold tracking-tight">{tab.modalMode === "add" ? t("Add User") : t("Edit User")}</div>
          <button onClick={tab.closeModal} className="flex size-[30px] flex-shrink-0 items-center justify-center rounded-lg border-none bg-[var(--surface-page)] text-[var(--text-muted)]">
            <X className="size-[18px]" strokeWidth={2} />
          </button>
        </div>

        <div className="flex flex-col gap-3.5 px-[22px] py-5">
          <div>
            <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Name *")}</label>
            <input value={tab.userForm.name} onChange={(e) => tab.setUserFormField("name", e.target.value)} className={inputClass(!!tab.userFormErrors.name)} />
            {tab.userFormErrors.name && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{tab.userFormErrors.name}</div>}
          </div>
          <div>
            <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Email *")}</label>
            <input value={tab.userForm.email} onChange={(e) => tab.setUserFormField("email", e.target.value)} className={inputClass(!!tab.userFormErrors.email)} />
            {tab.userFormErrors.email && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{tab.userFormErrors.email}</div>}
          </div>
          <div>
            <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Role")}</label>
            <div className="relative">
              <select
                value={tab.userForm.roleId}
                onChange={(e) => tab.setUserFormField("roleId", e.target.value)}
                className={cn(inputClass(), "cursor-pointer appearance-none pr-9")}
              >
                {tab.assignableRoles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-[var(--text-subtle)]" strokeWidth={2.2} />
            </div>
          </div>
          {tab.modalMode === "add" && (
            <>
              <p className="m-0 text-[12px] text-[var(--text-subtle)]">
                {t("No email is sent — you'll get a shareable invite link after creating this user. The account stays \"Invited\" until they use it.")}
              </p>
              <p className="m-0 text-[12px] text-[var(--text-subtle)]">
                {t("Inviting a driver to the Driver Portal? Use Drivers → select the driver → \"Invite to Driver Portal\" instead — it links the account to their driver record.")}
              </p>
            </>
          )}
        </div>

        <div className="flex justify-end gap-[9px] border-t border-[var(--border-subtle)] px-[22px] py-3.5">
          <button onClick={tab.closeModal} className="rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-2.5 text-[13.5px] font-semibold text-[var(--text-body)] hover:bg-[var(--surface-page)]">
            {tCommon("cancel")}
          </button>
          <button
            onClick={tab.submitUserForm}
            disabled={tab.submitting}
            className="rounded-[10px] border-none bg-[var(--status-blue-dot)] px-[18px] py-2.5 text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110 disabled:opacity-60"
          >
            {tab.submitting ? tCommon("saving") : tab.modalMode === "add" ? t("Create Invite") : t("Save Changes")}
          </button>
        </div>
      </div>
    </>
  )
}

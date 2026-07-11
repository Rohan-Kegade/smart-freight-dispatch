import { X } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import type { UseUsersRolesTab } from "@/hooks/useUsersRolesTab"

const inputClass = (hasError = false) =>
  cn("w-full rounded-[9px] border px-[11px] py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none", hasError ? "border-[var(--status-red-dot)] bg-[var(--status-red-bg)]" : "border-[var(--border-default)] bg-[var(--surface-card)]")

export function AddRoleModal({ tab }: { tab: UseUsersRolesTab }) {
  const { t } = useTranslation("settings")
  const { t: tCommon } = useTranslation("common")
  if (!tab.roleModalOpen) return null

  return (
    <>
      <div className="animate-in fade-in fixed inset-0 z-[170] bg-[rgba(8,12,20,.5)] duration-150" onClick={tab.closeRoleModal} />
      <div className="animate-in zoom-in-95 fixed top-1/2 left-1/2 z-[180] w-[92vw] max-w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-[var(--surface-card)] shadow-[0_24px_60px_rgba(8,12,20,.3)] duration-150">
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-[22px] py-[18px]">
          <div className="text-[16px] font-extrabold tracking-tight">{t("New Role")}</div>
          <button onClick={tab.closeRoleModal} className="flex size-[30px] flex-shrink-0 items-center justify-center rounded-lg border-none bg-[var(--surface-page)] text-[var(--text-muted)]">
            <X className="size-[18px]" strokeWidth={2} />
          </button>
        </div>

        <div className="flex flex-col gap-3.5 px-[22px] py-5">
          <div>
            <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Role name *")}</label>
            <input value={tab.roleForm.name} onChange={(e) => tab.setRoleFormField("name", e.target.value)} className={inputClass(!!tab.roleFormErrors.name)} placeholder={t("e.g. Admin")} />
            {tab.roleFormErrors.name && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{tab.roleFormErrors.name}</div>}
          </div>
          <div>
            <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Description")}</label>
            <input value={tab.roleForm.description} onChange={(e) => tab.setRoleFormField("description", e.target.value)} className={inputClass()} placeholder={t("What this role is for")} />
          </div>
          <p className="m-0 text-[12px] text-[var(--text-subtle)]">{t("Starts with no access to any module — grant permissions from the matrix after creating it.")}</p>
        </div>

        <div className="flex justify-end gap-[9px] border-t border-[var(--border-subtle)] px-[22px] py-3.5">
          <button onClick={tab.closeRoleModal} className="rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-2.5 text-[13.5px] font-semibold text-[var(--text-body)] hover:bg-[var(--surface-page)]">
            {tCommon("cancel")}
          </button>
          <button
            onClick={tab.submitRoleForm}
            disabled={tab.submittingRole}
            className="rounded-[10px] border-none bg-[var(--status-blue-dot)] px-[18px] py-2.5 text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110 disabled:opacity-60"
          >
            {tab.submittingRole ? t("Creating…") : t("Create Role")}
          </button>
        </div>
      </div>
    </>
  )
}

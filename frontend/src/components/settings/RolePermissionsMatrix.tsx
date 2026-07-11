import { Lock, Trash2 } from "lucide-react"
import { useTranslation } from "react-i18next"
import { SUPER_ADMIN_ROLE_NAME, permissionModuleLabels, permissionModules } from "@/types/settings"
import type { UseUsersRolesTab } from "@/hooks/useUsersRolesTab"
import type { ModulePermissions, RoleDefinition } from "@/types/settings"

const permKeys: (keyof ModulePermissions)[] = ["view", "create", "edit", "delete"]

export function RolePermissionsMatrix({ tab, role }: { tab: UseUsersRolesTab; role: RoleDefinition }) {
  const { t } = useTranslation("settings")
  const { t: tCommon } = useTranslation("common")
  const draft = tab.roleDraft?.[role.id]
  if (!draft) return null
  const dirty = tab.roleDirty(role.id)
  const locked = role.name === SUPER_ADMIN_ROLE_NAME
  const readOnly = locked || !tab.canEdit

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-[14px] font-bold text-[var(--text-heading)]">
            {role.name}
            {locked && <Lock className="size-3.5 text-[var(--text-subtle)]" strokeWidth={2} />}
          </div>
          <div className="mt-0.5 text-[12.5px] text-[var(--text-muted)]">{role.description}</div>
        </div>
        <div className="flex flex-shrink-0 items-center gap-2">
          {!role.isSystemRole && tab.canDelete && (
            <button
              onClick={() => tab.requestDeleteRole(role)}
              title={t("Delete role")}
              className="flex size-[34px] items-center justify-center rounded-[9px] border border-[var(--status-red-bg)] bg-[var(--surface-card)] text-[var(--status-red-fg)] hover:bg-[var(--status-red-bg)]"
            >
              <Trash2 className="size-[14px]" strokeWidth={1.8} />
            </button>
          )}
          {locked ? (
            <span className="rounded-[9px] border border-[var(--border-default)] bg-[var(--surface-page)] px-3.5 py-2 text-[12.5px] font-bold text-[var(--text-subtle)]">{t("Full access — locked")}</span>
          ) : (
            <button
              onClick={() => tab.saveRolePermissions(role.id)}
              disabled={!dirty || !tab.canEdit}
              className="rounded-[9px] border border-[var(--border-default)] bg-[var(--surface-card)] px-3.5 py-2 text-[12.5px] font-bold text-[var(--text-body)] hover:bg-[var(--surface-page)] disabled:pointer-events-none disabled:opacity-30"
            >
              {tCommon("save")}
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] border-collapse text-[12.5px]">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] text-left text-[11px] font-bold tracking-[.04em] text-[var(--text-subtle)] uppercase">
              <th className="py-2 pr-2 font-bold">{t("Module")}</th>
              {permKeys.map((k) => (
                <th key={k} className="px-2 py-2 text-center font-bold capitalize">
                  {t(k)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {permissionModules.map((m) => (
              <tr key={m} className="border-b border-[var(--border-subtle)] last:border-0">
                <td className="py-2 pr-2 font-semibold text-[var(--text-body)]">{t(permissionModuleLabels[m])}</td>
                {permKeys.map((k) => (
                  <td key={k} className="px-2 py-2 text-center">
                    <input
                      type="checkbox"
                      checked={draft[m][k]}
                      disabled={readOnly}
                      onChange={() => tab.toggleRolePermission(role.id, m, k)}
                      className="size-[15px] accent-[#2563eb] disabled:opacity-40"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

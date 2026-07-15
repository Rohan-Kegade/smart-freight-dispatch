import { Pencil, Plus, Power, RotateCw, Trash2 } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { AddUserModal } from "@/components/settings/AddUserModal"
import { AddRoleModal } from "@/components/settings/AddRoleModal"
import { ConfirmDialog } from "@/components/settings/ConfirmDialog"
import { RolePermissionsMatrix } from "@/components/settings/RolePermissionsMatrix"
import { formatLastLogin } from "@/lib/settings-utils"
import type { UseUsersRolesTab } from "@/hooks/useUsersRolesTab"
import type { UserAccountStatus } from "@/types/settings"

const statusMeta: Record<UserAccountStatus, { label: string; bg: string; color: string }> = {
  active: { label: "Active", bg: "var(--status-green-bg)", color: "var(--status-green-fg)" },
  inactive: { label: "Inactive", bg: "var(--status-grey-bg)", color: "var(--text-muted)" },
  invited: { label: "Invited", bg: "var(--status-blue-bg)", color: "var(--status-blue-fg)" },
}

export function UsersRolesTab({ tab }: { tab: UseUsersRolesTab }) {
  const { t } = useTranslation("settings")
  const { t: tCommon } = useTranslation("common")
  if (tab.loading) return <div className="text-[13px] text-[var(--text-subtle)]">{tCommon("loading")}</div>

  return (
    <div className="flex flex-col gap-9">
      <div>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="m-0 mb-1 text-[15px] font-bold text-[var(--text-heading)]">{t("Users")}</h2>
            <p className="m-0 text-[13px] text-[var(--text-muted)]">
              <span className="font-mono font-semibold text-[var(--text-body)]">{tab.users.length}</span> {t("users")} · <span className="font-semibold text-[var(--status-green-fg)]">{tab.activeCount}</span> {t("active")}
            </p>
          </div>
          <div className="flex flex-shrink-0 items-center gap-2.5">
            <button
              onClick={tab.reload}
              title={tCommon("refresh")}
              className="flex size-10 flex-shrink-0 items-center justify-center rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-body)] hover:bg-[var(--surface-page)]"
            >
              <RotateCw className="size-4" strokeWidth={2} />
            </button>
            {tab.canManage && (
              <button
                onClick={tab.openAddModal}
                className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-[10px] bg-[var(--status-blue-dot)] px-3.5 py-2.5 text-[13px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110"
              >
                <Plus className="size-[16px]" strokeWidth={2.4} />
                {t("Add User")}
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)]">
          <table className="w-full min-w-[640px] border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-sidebar)] text-left text-[11px] font-bold tracking-[.04em] text-[var(--text-subtle)] uppercase">
                <th className="px-4 py-3 font-bold">{tCommon("name")}</th>
                <th className="px-4 py-3 font-bold">{tCommon("email")}</th>
                <th className="px-4 py-3 font-bold">{t("Role")}</th>
                <th className="px-4 py-3 font-bold">{tCommon("status")}</th>
                <th className="px-4 py-3 font-bold">{t("Last Login")}</th>
                <th className="px-4 py-3 font-bold">{tCommon("actions")}</th>
              </tr>
            </thead>
            <tbody>
              {tab.users.map((u) => {
                const sm = statusMeta[u.status]
                return (
                  <tr key={u.id} className="border-b border-[var(--border-subtle)] last:border-0">
                    <td className="px-4 py-3 font-semibold text-[var(--text-heading)]">{u.name}</td>
                    <td className="px-4 py-3 text-[var(--text-body)]">{u.email}</td>
                    <td className="px-4 py-3 text-[var(--text-body)]">{u.role}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full px-2.5 py-1 text-[11px] font-bold" style={{ background: sm.bg, color: sm.color }}>
                        {t(sm.label)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-subtle)]">{formatLastLogin(u.lastLogin)}</td>
                    <td className="px-4 py-3">
                      {tab.canEdit || tab.canDelete ? (
                        <div className="flex gap-1.5">
                          {tab.canEdit && (
                            <>
                              <button onClick={() => tab.openEditModal(u)} title={tCommon("edit")} className="flex size-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-body)] hover:bg-[var(--surface-page)]">
                                <Pencil className="size-[14px]" strokeWidth={1.8} />
                              </button>
                              <button
                                onClick={() => tab.requestDeactivate(u)}
                                title={u.status === "active" ? t("Deactivate") : t("Reactivate")}
                                className={cn(
                                  "flex size-8 items-center justify-center rounded-lg border bg-[var(--surface-card)] hover:bg-[var(--surface-page)]",
                                  u.status === "active" ? "border-[var(--status-red-bg)] text-[var(--status-red-fg)]" : "border-[var(--border-subtle)] text-[var(--text-body)]"
                                )}
                              >
                                <Power className="size-[14px]" strokeWidth={1.8} />
                              </button>
                            </>
                          )}
                          {tab.canDelete && u.id !== tab.currentUserId && (
                            <button
                              onClick={() => tab.requestDeleteUser(u)}
                              title={tCommon("delete")}
                              className="flex size-8 items-center justify-center rounded-lg border border-[var(--status-red-bg)] bg-[var(--surface-card)] text-[var(--status-red-fg)] hover:bg-[var(--surface-page)]"
                            >
                              <Trash2 className="size-[14px]" strokeWidth={1.8} />
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className="text-[12px] text-[var(--text-subtle)]">—</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="m-0 mb-1 text-[15px] font-bold text-[var(--text-heading)]">{t("Role Definitions")}</h2>
            <p className="m-0 text-[13px] text-[var(--text-muted)]">{t("Per-module permissions for each role. Changes save independently per role.")}</p>
          </div>
          {tab.canManage && (
            <button
              onClick={tab.openAddRoleModal}
              className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] px-3.5 py-2.5 text-[13px] font-bold text-[var(--text-body)] hover:bg-[var(--surface-page)]"
            >
              <Plus className="size-[16px]" strokeWidth={2.4} />
              {t("Add Role")}
            </button>
          )}
        </div>
        <div className="flex flex-col gap-4">
          {tab.roles.map((r) => (
            <RolePermissionsMatrix key={r.id} tab={tab} role={r} />
          ))}
        </div>
      </div>

      <AddUserModal tab={tab} />
      <AddRoleModal tab={tab} />
      <ConfirmDialog
        open={!!tab.confirmTarget}
        title={tab.confirmTarget?.status === "active" ? t("Deactivate {{name}}?", { name: tab.confirmTarget?.name }) : t("Reactivate {{name}}?", { name: tab.confirmTarget?.name })}
        message={
          tab.confirmTarget?.status === "active"
            ? t("They will immediately lose access to the app. This can be reversed at any time.")
            : t("They will regain access with their existing role and permissions.")
        }
        confirmLabel={tab.confirmTarget?.status === "active" ? t("Deactivate") : t("Reactivate")}
        tone={tab.confirmTarget?.status === "active" ? "danger" : "warning"}
        onConfirm={tab.confirmDeactivate}
        onCancel={tab.cancelDeactivate}
      />
      <ConfirmDialog
        open={!!tab.deleteUserTarget}
        title={t('Delete {{name}}?', { name: tab.deleteUserTarget?.name })}
        message={t("This can't be undone. Users with existing activity (routes created, match decisions made) can't be deleted — deactivate them instead.")}
        confirmLabel={tCommon("delete")}
        tone="danger"
        onConfirm={tab.confirmDeleteUser}
        onCancel={tab.cancelDeleteUser}
      />
      <ConfirmDialog
        open={!!tab.deleteRoleTarget}
        title={t('Delete role "{{name}}"?', { name: tab.deleteRoleTarget?.name })}
        message={t("This can't be undone. Roles with users still assigned can't be deleted — reassign them first.")}
        confirmLabel={tCommon("delete")}
        tone="danger"
        onConfirm={tab.confirmDeleteRole}
        onCancel={tab.cancelDeleteRole}
      />
    </div>
  )
}

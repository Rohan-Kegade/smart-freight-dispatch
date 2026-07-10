import { Pencil, Plus, Power } from "lucide-react"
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
  if (tab.loading) return <div className="text-[13px] text-[var(--text-subtle)]">Loading…</div>

  return (
    <div className="flex flex-col gap-9">
      <div>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="m-0 mb-1 text-[15px] font-bold text-[var(--text-heading)]">Users</h2>
            <p className="m-0 text-[13px] text-[var(--text-muted)]">
              <span className="font-mono font-semibold text-[var(--text-body)]">{tab.users.length}</span> users · <span className="font-semibold text-[var(--status-green-fg)]">{tab.activeCount}</span> active
            </p>
          </div>
          {tab.canManage && (
            <button
              onClick={tab.openAddModal}
              className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-[10px] bg-[var(--status-blue-dot)] px-3.5 py-2.5 text-[13px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110"
            >
              <Plus className="size-[16px]" strokeWidth={2.4} />
              Add User
            </button>
          )}
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)]">
          <table className="w-full min-w-[640px] border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-sidebar)] text-left text-[11px] font-bold tracking-[.04em] text-[var(--text-subtle)] uppercase">
                <th className="px-4 py-3 font-bold">Name</th>
                <th className="px-4 py-3 font-bold">Email</th>
                <th className="px-4 py-3 font-bold">Role</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold">Last Login</th>
                <th className="px-4 py-3 font-bold">Actions</th>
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
                        {sm.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-subtle)]">{formatLastLogin(u.lastLogin)}</td>
                    <td className="px-4 py-3">
                      {tab.canEdit ? (
                        <div className="flex gap-1.5">
                          <button onClick={() => tab.openEditModal(u)} title="Edit" className="flex size-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-body)] hover:bg-[var(--surface-page)]">
                            <Pencil className="size-[14px]" strokeWidth={1.8} />
                          </button>
                          <button
                            onClick={() => tab.requestDeactivate(u)}
                            title={u.status === "active" ? "Deactivate" : "Reactivate"}
                            className={cn(
                              "flex size-8 items-center justify-center rounded-lg border bg-[var(--surface-card)] hover:bg-[var(--surface-page)]",
                              u.status === "active" ? "border-[var(--status-red-bg)] text-[var(--status-red-fg)]" : "border-[var(--border-subtle)] text-[var(--text-body)]"
                            )}
                          >
                            <Power className="size-[14px]" strokeWidth={1.8} />
                          </button>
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
            <h2 className="m-0 mb-1 text-[15px] font-bold text-[var(--text-heading)]">Role Definitions</h2>
            <p className="m-0 text-[13px] text-[var(--text-muted)]">Per-module permissions for each role. Changes save independently per role.</p>
          </div>
          {tab.canManage && (
            <button
              onClick={tab.openAddRoleModal}
              className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] px-3.5 py-2.5 text-[13px] font-bold text-[var(--text-body)] hover:bg-[var(--surface-page)]"
            >
              <Plus className="size-[16px]" strokeWidth={2.4} />
              Add Role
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
        title={tab.confirmTarget?.status === "active" ? `Deactivate ${tab.confirmTarget?.name}?` : `Reactivate ${tab.confirmTarget?.name}?`}
        message={
          tab.confirmTarget?.status === "active"
            ? "They will immediately lose access to the app. This can be reversed at any time."
            : "They will regain access with their existing role and permissions."
        }
        confirmLabel={tab.confirmTarget?.status === "active" ? "Deactivate" : "Reactivate"}
        tone={tab.confirmTarget?.status === "active" ? "danger" : "warning"}
        onConfirm={tab.confirmDeactivate}
        onCancel={tab.cancelDeactivate}
      />
      <ConfirmDialog
        open={!!tab.deleteRoleTarget}
        title={`Delete role "${tab.deleteRoleTarget?.name}"?`}
        message="This can't be undone. Roles with users still assigned can't be deleted — reassign them first."
        confirmLabel="Delete"
        tone="danger"
        onConfirm={tab.confirmDeleteRole}
        onCancel={tab.cancelDeleteRole}
      />
    </div>
  )
}

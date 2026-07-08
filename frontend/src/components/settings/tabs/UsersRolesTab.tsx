import { Pencil, Plus, Power } from "lucide-react"
import { cn } from "@/lib/utils"
import { AddUserModal } from "@/components/settings/AddUserModal"
import { ConfirmDialog } from "@/components/settings/ConfirmDialog"
import { RolePermissionsMatrix } from "@/components/settings/RolePermissionsMatrix"
import { formatLastLogin } from "@/lib/settings-utils"
import type { UseUsersRolesTab } from "@/hooks/useUsersRolesTab"
import type { UserAccountStatus } from "@/types/settings"

const statusMeta: Record<UserAccountStatus, { label: string; bg: string; color: string }> = {
  active: { label: "Active", bg: "#e7f6ec", color: "#15803d" },
  inactive: { label: "Inactive", bg: "#eef1f4", color: "#667085" },
  invited: { label: "Invited", bg: "#e6effd", color: "#1d4ed8" },
}

export function UsersRolesTab({ tab }: { tab: UseUsersRolesTab }) {
  if (tab.loading) return <div className="text-[13px] text-[#98a2b3]">Loading…</div>

  return (
    <div className="flex flex-col gap-9">
      <div>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="m-0 mb-1 text-[15px] font-bold text-[#0f172a]">Users</h2>
            <p className="m-0 text-[13px] text-[#64748b]">
              <span className="font-mono font-semibold text-[#475467]">{tab.users.length}</span> users · <span className="font-semibold text-[#15803d]">{tab.activeCount}</span> active
            </p>
          </div>
          <button
            onClick={tab.openAddModal}
            className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-[10px] bg-[#2563eb] px-3.5 py-2.5 text-[13px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110"
          >
            <Plus className="size-[16px]" strokeWidth={2.4} />
            Add User
          </button>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[#e8ebef]">
          <table className="w-full min-w-[640px] border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-[#eef1f4] bg-[#f8fafc] text-left text-[11px] font-bold tracking-[.04em] text-[#98a2b3] uppercase">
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
                  <tr key={u.id} className="border-b border-[#f4f6f8] last:border-0">
                    <td className="px-4 py-3 font-semibold text-[#14171c]">{u.name}</td>
                    <td className="px-4 py-3 text-[#475467]">{u.email}</td>
                    <td className="px-4 py-3 text-[#475467]">{u.role}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full px-2.5 py-1 text-[11px] font-bold" style={{ background: sm.bg, color: sm.color }}>
                        {sm.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#98a2b3]">{formatLastLogin(u.lastLogin)}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5">
                        <button onClick={() => tab.openEditModal(u)} title="Edit" className="flex size-8 items-center justify-center rounded-lg border border-[#e6e9ee] bg-white text-[#475467] hover:bg-[#f4f6f8]">
                          <Pencil className="size-[14px]" strokeWidth={1.8} />
                        </button>
                        <button
                          onClick={() => tab.requestDeactivate(u)}
                          title={u.status === "active" ? "Deactivate" : "Reactivate"}
                          className={cn(
                            "flex size-8 items-center justify-center rounded-lg border bg-white hover:bg-[#f4f6f8]",
                            u.status === "active" ? "border-[#f3cfcf] text-[#c0261c]" : "border-[#e6e9ee] text-[#475467]"
                          )}
                        >
                          <Power className="size-[14px]" strokeWidth={1.8} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h2 className="m-0 mb-1 text-[15px] font-bold text-[#0f172a]">Role Definitions</h2>
        <p className="m-0 mb-4 text-[13px] text-[#64748b]">Per-module permissions for each role. Changes save independently per role.</p>
        <div className="flex flex-col gap-4">
          {tab.roles.map((r) => (
            <RolePermissionsMatrix key={r.name} tab={tab} role={r} />
          ))}
        </div>
      </div>

      <AddUserModal tab={tab} />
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
    </div>
  )
}

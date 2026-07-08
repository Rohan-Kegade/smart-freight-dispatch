import { permissionModuleLabels, permissionModules } from "@/types/settings"
import type { UseUsersRolesTab } from "@/hooks/useUsersRolesTab"
import type { ModulePermissions, RoleDefinition } from "@/types/settings"

const permKeys: (keyof ModulePermissions)[] = ["view", "create", "edit", "delete"]

export function RolePermissionsMatrix({ tab, role }: { tab: UseUsersRolesTab; role: RoleDefinition }) {
  const draft = tab.roleDraft?.[role.name]
  if (!draft) return null
  const dirty = tab.roleDirty(role.name)

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <div className="text-[14px] font-bold text-[var(--text-heading)]">{role.name}</div>
          <div className="mt-0.5 text-[12.5px] text-[var(--text-muted)]">{role.description}</div>
        </div>
        <button
          onClick={() => tab.saveRolePermissions(role.name)}
          disabled={!dirty}
          className="flex-shrink-0 rounded-[9px] border border-[var(--border-default)] bg-[var(--surface-card)] px-3.5 py-2 text-[12.5px] font-bold text-[var(--text-body)] hover:bg-[var(--surface-page)] disabled:pointer-events-none disabled:opacity-30"
        >
          Save
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] border-collapse text-[12.5px]">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] text-left text-[11px] font-bold tracking-[.04em] text-[var(--text-subtle)] uppercase">
              <th className="py-2 pr-2 font-bold">Module</th>
              {permKeys.map((k) => (
                <th key={k} className="px-2 py-2 text-center font-bold capitalize">
                  {k}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {permissionModules.map((m) => (
              <tr key={m} className="border-b border-[var(--border-subtle)] last:border-0">
                <td className="py-2 pr-2 font-semibold text-[var(--text-body)]">{permissionModuleLabels[m]}</td>
                {permKeys.map((k) => (
                  <td key={k} className="px-2 py-2 text-center">
                    <input
                      type="checkbox"
                      checked={draft[m][k]}
                      onChange={() => tab.toggleRolePermission(role.name, m, k)}
                      className="size-[15px] accent-[#2563eb]"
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

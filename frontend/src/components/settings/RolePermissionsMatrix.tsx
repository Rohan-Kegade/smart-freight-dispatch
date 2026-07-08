import { permissionModuleLabels, permissionModules } from "@/types/settings"
import type { UseUsersRolesTab } from "@/hooks/useUsersRolesTab"
import type { ModulePermissions, RoleDefinition } from "@/types/settings"

const permKeys: (keyof ModulePermissions)[] = ["view", "create", "edit", "delete"]

export function RolePermissionsMatrix({ tab, role }: { tab: UseUsersRolesTab; role: RoleDefinition }) {
  const draft = tab.roleDraft?.[role.name]
  if (!draft) return null
  const dirty = tab.roleDirty(role.name)

  return (
    <div className="rounded-2xl border border-[#e8ebef] p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <div className="text-[14px] font-bold text-[#0f172a]">{role.name}</div>
          <div className="mt-0.5 text-[12.5px] text-[#64748b]">{role.description}</div>
        </div>
        <button
          onClick={() => tab.saveRolePermissions(role.name)}
          disabled={!dirty}
          className="flex-shrink-0 rounded-[9px] border border-[#d5dae1] bg-white px-3.5 py-2 text-[12.5px] font-bold text-[#475467] hover:bg-[#f4f6f8] disabled:pointer-events-none disabled:opacity-30"
        >
          Save
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] border-collapse text-[12.5px]">
          <thead>
            <tr className="border-b border-[#eef1f4] text-left text-[11px] font-bold tracking-[.04em] text-[#98a2b3] uppercase">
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
              <tr key={m} className="border-b border-[#f4f6f8] last:border-0">
                <td className="py-2 pr-2 font-semibold text-[#344054]">{permissionModuleLabels[m]}</td>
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

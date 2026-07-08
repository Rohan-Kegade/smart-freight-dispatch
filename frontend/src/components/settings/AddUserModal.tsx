import { X } from "lucide-react"
import { cn } from "@/lib/utils"
import { systemRoleNames } from "@/types/settings"
import type { UseUsersRolesTab } from "@/hooks/useUsersRolesTab"

const inputClass = (hasError = false) =>
  cn("w-full rounded-[9px] border px-[11px] py-2.5 text-[13.5px] text-[#14171c] outline-none", hasError ? "border-[#e6a3a3] bg-[#fffafa]" : "border-[#d5dae1] bg-white")

export function AddUserModal({ tab }: { tab: UseUsersRolesTab }) {
  if (!tab.modalOpen) return null

  return (
    <>
      <div className="animate-in fade-in fixed inset-0 z-[170] bg-[rgba(8,12,20,.5)] duration-150" onClick={tab.closeModal} />
      <div className="animate-in zoom-in-95 fixed top-1/2 left-1/2 z-[180] w-[92vw] max-w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white shadow-[0_24px_60px_rgba(8,12,20,.3)] duration-150">
        <div className="flex items-start justify-between gap-3 border-b border-[#eef1f4] px-[22px] py-[18px]">
          <div className="text-[16px] font-extrabold tracking-tight">{tab.modalMode === "add" ? "Add User" : "Edit User"}</div>
          <button onClick={tab.closeModal} className="flex size-[30px] flex-shrink-0 items-center justify-center rounded-lg border-none bg-[#f4f6f8] text-[#667085]">
            <X className="size-[18px]" strokeWidth={2} />
          </button>
        </div>

        <div className="flex flex-col gap-3.5 px-[22px] py-5">
          <div>
            <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Name *</label>
            <input value={tab.userForm.name} onChange={(e) => tab.setUserFormField("name", e.target.value)} className={inputClass(!!tab.userFormErrors.name)} />
            {tab.userFormErrors.name && <div className="mt-1 text-[11px] font-semibold text-[#c0261c]">{tab.userFormErrors.name}</div>}
          </div>
          <div>
            <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Email *</label>
            <input value={tab.userForm.email} onChange={(e) => tab.setUserFormField("email", e.target.value)} className={inputClass(!!tab.userFormErrors.email)} />
            {tab.userFormErrors.email && <div className="mt-1 text-[11px] font-semibold text-[#c0261c]">{tab.userFormErrors.email}</div>}
          </div>
          <div>
            <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Role</label>
            <select value={tab.userForm.role} onChange={(e) => tab.setUserFormField("role", e.target.value as typeof tab.userForm.role)} className={cn(inputClass(), "appearance-none")}>
              {systemRoleNames.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          {tab.modalMode === "add" && <p className="m-0 text-[12px] text-[#98a2b3]">An invite email will be sent to this address — the account stays "Invited" until they sign in.</p>}
        </div>

        <div className="flex justify-end gap-[9px] border-t border-[#eef1f4] px-[22px] py-3.5">
          <button onClick={tab.closeModal} className="rounded-[10px] border border-[#d5dae1] bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#475467] hover:bg-[#f4f6f8]">
            Cancel
          </button>
          <button
            onClick={tab.submitUserForm}
            disabled={tab.submitting}
            className="rounded-[10px] border-none bg-[#2563eb] px-[18px] py-2.5 text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110 disabled:opacity-60"
          >
            {tab.submitting ? "Saving…" : tab.modalMode === "add" ? "Send Invite" : "Save Changes"}
          </button>
        </div>
      </div>
    </>
  )
}

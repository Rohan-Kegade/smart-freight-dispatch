import { PortalSheet } from "@/components/driver-portal/PortalSheet"
import type { UseDriverPortal } from "@/hooks/useDriverPortal"

interface ChangePasswordSheetProps {
  dp: UseDriverPortal
}

export function ChangePasswordSheet({ dp }: ChangePasswordSheetProps) {
  if (!dp.changePwOpen) return null

  return (
    <PortalSheet onClose={dp.closeChangePw}>
      <div className="text-xl font-extrabold tracking-tight">Change password</div>
      <div className="mt-0.5 mb-4.5 text-[13px] text-[#98a2b3]">Choose a new password for your driver account</div>

      <label className="mb-2 block text-[12.5px] font-bold text-[#475467]">Current password</label>
      <input
        type="password"
        value={dp.currentPw}
        onChange={(e) => dp.setCurrentPw(e.target.value)}
        className="w-full rounded-xl border-[1.5px] border-[#d5dae1] px-[15px] py-3.5 text-base text-[#14171c] outline-none"
      />

      <label className="mt-4 mb-2 block text-[12.5px] font-bold text-[#475467]">New password</label>
      <input
        type="password"
        value={dp.newPw}
        onChange={(e) => dp.setNewPw(e.target.value)}
        placeholder="At least 8 characters"
        className="w-full rounded-xl border-[1.5px] border-[#d5dae1] px-[15px] py-3.5 text-base text-[#14171c] outline-none"
      />

      <button
        onClick={dp.submitChangePw}
        disabled={dp.changingPw}
        className="mt-5 w-full rounded-2xl border-none bg-[#2563eb] py-4 text-base font-extrabold text-white shadow-[0_4px_14px_rgba(37,99,235,.32)] hover:brightness-110 disabled:opacity-60"
      >
        {dp.changingPw ? "Updating…" : "Update password"}
      </button>
    </PortalSheet>
  )
}

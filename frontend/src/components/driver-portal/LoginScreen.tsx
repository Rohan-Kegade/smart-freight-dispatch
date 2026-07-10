import { Link } from "react-router-dom"
import { Truck } from "lucide-react"
import type { UseDriverPortal } from "@/hooks/useDriverPortal"

interface LoginScreenProps {
  dp: UseDriverPortal
}

export function LoginScreen({ dp }: LoginScreenProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[linear-gradient(180deg,#101725,#1b2740)] p-6">
      <div className="w-full max-w-[380px] rounded-[20px] bg-white p-7 shadow-[0_20px_50px_rgba(8,12,20,.35)]">
        <div className="mb-6.5 text-center">
          <Link to="/" className="mb-3.5 inline-flex size-13 items-center justify-center rounded-[14px] bg-gradient-to-br from-[#2563eb] to-[#1e40af] shadow-[0_6px_16px_rgba(37,99,235,.4)]">
            <Truck className="size-6.5 text-white" strokeWidth={2} />
          </Link>
          <div className="text-[22px] font-extrabold tracking-tight text-[#14171c]">Fleetline</div>
          <div className="mt-1 text-[13.5px] text-[#98a2b3]">Driver Portal</div>
        </div>

        <label className="mb-2 block text-[12.5px] font-bold text-[#475467]">Phone or email</label>
        <input
          value={dp.loginId}
          onChange={(e) => dp.setLoginId(e.target.value)}
          placeholder="98200 12345"
          className="w-full rounded-xl border-[1.5px] border-[#d5dae1] px-[15px] py-3.5 text-base text-[#14171c] outline-none"
        />

        <label className="mt-3.5 mb-2 block text-[12.5px] font-bold text-[#475467]">Password</label>
        <input
          type="password"
          value={dp.loginPw}
          onChange={(e) => dp.setLoginPw(e.target.value)}
          placeholder="••••••••"
          className="w-full rounded-xl border-[1.5px] border-[#d5dae1] px-[15px] py-3.5 text-base text-[#14171c] outline-none"
        />

        <button
          onClick={dp.onLogin}
          className="mt-5.5 w-full rounded-xl border-none bg-[#2563eb] py-[15px] text-base font-bold text-white shadow-[0_4px_14px_rgba(37,99,235,.32)] hover:brightness-110"
        >
          Log In
        </button>
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault()
            dp.onForgot()
          }}
          className="mt-4 block text-center text-[13px] font-semibold text-[#667085]"
        >
          Forgot password?
        </a>
      </div>
      <div className="mt-6 text-xs text-white/50">Fleetline Technologies · West Zone</div>
      <Link to="/login" className="mt-3 text-[13px] font-semibold text-white/70 hover:text-white">
        Go to Main Portal →
      </Link>
    </div>
  )
}

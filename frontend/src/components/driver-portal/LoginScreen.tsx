import { Link } from "react-router-dom"
import { Eye, EyeOff, Loader2, Truck } from "lucide-react"
import type { UseDriverPortal } from "@/hooks/useDriverPortal"
import { PortalToast } from "@/components/driver-portal/PortalToast"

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

        <form
          onSubmit={(e) => {
            e.preventDefault()
            dp.onLogin()
          }}
          noValidate
        >
          {dp.loginError && (
            <div className="mb-3.5 rounded-[10px] border border-[#f3cfcf] bg-[#fdf2f2] px-3.5 py-2.5 text-[13px] font-medium text-[#c0261c]" role="alert">
              {dp.loginError}
            </div>
          )}

          <label htmlFor="loginId" className="mb-2 block text-[12.5px] font-bold text-[#475467]">
            Phone or email
          </label>
          <input
            id="loginId"
            value={dp.loginId}
            onChange={(e) => dp.setLoginId(e.target.value)}
            placeholder="98200 12345"
            autoComplete="username"
            className="w-full rounded-xl border-[1.5px] border-[#d5dae1] px-[15px] py-3.5 text-base text-[#14171c] outline-none"
          />

          <label htmlFor="loginPw" className="mt-3.5 mb-2 block text-[12.5px] font-bold text-[#475467]">
            Password
          </label>
          <div className="relative">
            <input
              id="loginPw"
              type={dp.loginShowPassword ? "text" : "password"}
              value={dp.loginPw}
              onChange={(e) => dp.setLoginPw(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              className="w-full rounded-xl border-[1.5px] border-[#d5dae1] py-3.5 pr-11 pl-[15px] text-base text-[#14171c] outline-none"
            />
            <button
              type="button"
              onClick={dp.toggleLoginShowPassword}
              tabIndex={-1}
              className="absolute top-1/2 right-3.5 flex size-6 -translate-y-1/2 items-center justify-center text-[#98a2b3] hover:text-[#475467]"
            >
              {dp.loginShowPassword ? <EyeOff className="size-[18px]" strokeWidth={2} /> : <Eye className="size-[18px]" strokeWidth={2} />}
            </button>
          </div>

          <button
            type="submit"
            disabled={dp.loginSubmitting}
            className="mt-5.5 flex w-full items-center justify-center gap-2 rounded-xl border-none bg-[#2563eb] py-[15px] text-base font-bold text-white shadow-[0_4px_14px_rgba(37,99,235,.32)] hover:brightness-110 disabled:pointer-events-none disabled:opacity-60"
          >
            {dp.loginSubmitting && <Loader2 className="size-[18px] animate-spin" strokeWidth={2.4} />}
            {dp.loginSubmitting ? "Logging in…" : "Log In"}
          </button>
        </form>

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

      <PortalToast message={dp.toast} />
    </div>
  )
}

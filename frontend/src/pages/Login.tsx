import { Link } from "react-router-dom"
import { ArrowLeft, Loader2, Truck } from "lucide-react"
import { cn } from "@/lib/utils"
import { AuthLayout } from "@/components/auth/AuthLayout"
import { PasswordField } from "@/components/auth/PasswordField"
import { useLoginForm } from "@/hooks/useLoginForm"

const inputClass = (hasError = false) =>
  cn(
    "w-full rounded-[9px] border px-[11px] py-2.5 text-[13.5px] text-[#14171c] outline-none focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/15",
    hasError ? "border-[#e6a3a3] bg-[#fffafa]" : "border-[#d5dae1] bg-white"
  )

export function Login() {
  const f = useLoginForm()

  return (
    <AuthLayout>
      <Link
        to="/"
        className="mb-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#64748b] hover:text-[#0f172a]"
      >
        <ArrowLeft className="size-3.5" strokeWidth={2.2} />
        Back to home
      </Link>

      <Link to="/" className="mb-7 flex items-center gap-2.5 lg:hidden">
        <div className="flex size-9 flex-shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#2563eb] to-[#1e40af] shadow-[0_2px_8px_rgba(37,99,235,.35)]">
          <Truck className="size-5 text-white" strokeWidth={2} />
        </div>
        <span className="text-lg font-extrabold tracking-tight text-[#0f172a]">Fleetline</span>
      </Link>

      <h1 className="m-0 mb-1.5 text-[22px] font-extrabold tracking-tight text-[#0f172a]">Sign in to your account</h1>
      <p className="m-0 mb-6 text-[13.5px] text-[#64748b]">Enter your dispatch team credentials to continue.</p>

      <div className="mb-5 rounded-[10px] border border-[#d9e6fd] bg-[#eef4ff] px-3.5 py-2.5 text-[12px] leading-relaxed text-[#1d4ed8]">
        Demo login — <span className="font-mono font-semibold">priya.deshmukh@fleetline.in</span> / <span className="font-mono font-semibold">fleetline123</span>
      </div>

      <form onSubmit={f.submit} noValidate className="flex flex-col gap-4">
        {f.formError && (
          <div className="rounded-[10px] border border-[#f3cfcf] bg-[#fdf2f2] px-3.5 py-2.5 text-[13px] font-medium text-[#c0261c]" role="alert">
            {f.formError}
          </div>
        )}

        <div>
          <label htmlFor="email" className="mb-[6px] block text-xs font-semibold text-[#475467]">
            Email
          </label>
          <input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={f.email}
            onChange={(e) => f.setEmail(e.target.value)}
            onBlur={f.blurEmail}
            aria-invalid={!!f.emailError}
            className={inputClass(!!f.emailError)}
          />
          {f.emailError && (
            <div className="mt-1 text-[11px] font-semibold text-[#c0261c]" role="alert">
              {f.emailError}
            </div>
          )}
        </div>

        <PasswordField
          id="password"
          label="Password"
          value={f.password}
          onChange={f.setPassword}
          onBlur={f.blurPassword}
          error={f.passwordError}
          showPassword={f.showPassword}
          onToggleShow={f.toggleShowPassword}
          labelRightSlot={
            <Link to="/forgot-password" className="text-[12px] font-semibold text-[#2563eb] hover:underline">
              Forgot password?
            </Link>
          }
        />

        <label className="flex items-center gap-2 text-[13px] text-[#475467]">
          <input type="checkbox" checked={f.remember} onChange={f.toggleRemember} className="size-[15px] accent-[#2563eb]" />
          Remember me
        </label>

        <button
          type="submit"
          disabled={f.submitting}
          className="mt-1 flex w-full items-center justify-center gap-2 rounded-[10px] border-none bg-[#2563eb] py-2.5 text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110 disabled:pointer-events-none disabled:opacity-60"
        >
          {f.submitting && <Loader2 className="size-4 animate-spin" strokeWidth={2.4} />}
          {f.submitting ? "Signing in…" : "Sign In"}
        </button>
      </form>

      <p className="m-0 mt-6 text-center text-[12px] text-[#98a2b3]">
        Need access? Ask an admin to invite you from Settings → Users &amp; Roles.
      </p>
      <p className="m-0 mt-2 text-center text-[12.5px] text-[#64748b]">
        New company?{" "}
        <Link to="/signup" className="font-semibold text-[#2563eb] hover:underline">
          Create an account
        </Link>
      </p>
      <p className="m-0 mt-2 text-center text-[12.5px] text-[#64748b]">
        Driver?{" "}
        <Link to="/driver-portal" className="font-semibold text-[#2563eb] hover:underline">
          Go to Driver Portal
        </Link>
      </p>
    </AuthLayout>
  )
}

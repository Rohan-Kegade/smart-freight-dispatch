import { Link } from "react-router-dom"
import { CheckCircle2, Loader2, Truck } from "lucide-react"
import { AuthLayout } from "@/components/auth/AuthLayout"
import { PasswordField } from "@/components/auth/PasswordField"
import { PasswordStrengthBar } from "@/components/auth/PasswordStrengthBar"
import { useResetPasswordForm } from "@/hooks/useResetPasswordForm"

export function ResetPassword() {
  const f = useResetPasswordForm()

  return (
    <AuthLayout>
      <Link to="/" className="mb-7 flex items-center gap-2.5 lg:hidden">
        <div className="flex size-9 flex-shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#2563eb] to-[#1e40af] shadow-[0_2px_8px_rgba(37,99,235,.35)]">
          <Truck className="size-5 text-white" strokeWidth={2} />
        </div>
        <span className="text-lg font-extrabold tracking-tight text-[#0f172a]">Fleetline</span>
      </Link>

      {f.done ? (
        <>
          <div className="mb-4 flex size-11 items-center justify-center rounded-full bg-[#e7f6ec]">
            <CheckCircle2 className="size-5 text-[#15803d]" strokeWidth={2} />
          </div>
          <h1 className="m-0 mb-1.5 text-[22px] font-extrabold tracking-tight text-[#0f172a]">Password updated</h1>
          <p className="m-0 mb-6 text-[13.5px] text-[#64748b]">Your password has been reset. Sign in with your new password.</p>
          <button
            onClick={f.goToLogin}
            className="flex w-full items-center justify-center gap-2 rounded-[10px] border-none bg-[#2563eb] py-2.5 text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110"
          >
            Sign In
          </button>
        </>
      ) : (
        <>
          <h1 className="m-0 mb-1.5 text-[22px] font-extrabold tracking-tight text-[#0f172a]">Choose a new password</h1>
          <p className="m-0 mb-6 text-[13.5px] text-[#64748b]">Enter a new password for your account.</p>

          {!f.hasToken ? (
            <div className="rounded-[10px] border border-[#f3cfcf] bg-[#fdf2f2] px-3.5 py-2.5 text-[13px] font-medium text-[#c0261c]" role="alert">
              This reset link is missing its token.{" "}
              <Link to="/forgot-password" className="font-semibold underline">
                Request a new one
              </Link>
              .
            </div>
          ) : (
            <form onSubmit={f.submit} noValidate className="flex flex-col gap-4">
              {f.formError && (
                <div className="rounded-[10px] border border-[#f3cfcf] bg-[#fdf2f2] px-3.5 py-2.5 text-[13px] font-medium text-[#c0261c]" role="alert">
                  {f.formError}
                </div>
              )}

              <div>
                <PasswordField
                  id="resetPassword"
                  label="New Password *"
                  value={f.password}
                  onChange={f.setPassword}
                  onBlur={f.blurPassword}
                  error={f.passwordError}
                  showPassword={f.showPassword}
                  onToggleShow={f.toggleShowPassword}
                />
                <PasswordStrengthBar password={f.password} />
                <p className="m-0 mt-1.5 text-[11px] text-[#98a2b3]">Min 8 characters, at least one number.</p>
              </div>

              <PasswordField
                id="resetConfirmPassword"
                label="Confirm Password *"
                value={f.confirmPassword}
                onChange={f.setConfirmPassword}
                onBlur={f.blurConfirmPassword}
                error={f.confirmPasswordError}
                showPassword={f.showConfirmPassword}
                onToggleShow={f.toggleShowConfirmPassword}
              />

              <button
                type="submit"
                disabled={f.submitting}
                className="mt-1 flex w-full items-center justify-center gap-2 rounded-[10px] border-none bg-[#2563eb] py-2.5 text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110 disabled:pointer-events-none disabled:opacity-60"
              >
                {f.submitting && <Loader2 className="size-4 animate-spin" strokeWidth={2.4} />}
                {f.submitting ? "Updating…" : "Update Password"}
              </button>
            </form>
          )}
        </>
      )}

      <Link to="/login" className="mt-6 flex items-center justify-center gap-1.5 text-[12.5px] font-semibold text-[#2563eb] hover:underline">
        Back to Sign In
      </Link>
    </AuthLayout>
  )
}

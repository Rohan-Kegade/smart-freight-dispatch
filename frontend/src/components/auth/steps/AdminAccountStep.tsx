import { cn } from "@/lib/utils"
import { PasswordField } from "@/components/auth/PasswordField"
import { PasswordStrengthBar } from "@/components/auth/PasswordStrengthBar"
import type { UseSignupWizard } from "@/hooks/useSignupWizard"

const inputClass = (hasError = false) =>
  cn(
    "w-full rounded-[9px] border px-[11px] py-2.5 text-[13.5px] text-[#14171c] outline-none focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/15",
    hasError ? "border-[#e6a3a3] bg-[#fffafa]" : "border-[#d5dae1] bg-white"
  )

export function AdminAccountStep({ f }: { f: UseSignupWizard }) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <label htmlFor="fullName" className="mb-[6px] block text-xs font-semibold text-[#475467]">
          Full Name *
        </label>
        <input
          id="fullName"
          value={f.admin.fullName}
          onChange={(e) => f.setAdminField("fullName", e.target.value)}
          onBlur={() => f.blurAdminField("fullName")}
          aria-invalid={!!f.fullNameError}
          className={inputClass(!!f.fullNameError)}
        />
        {f.fullNameError && (
          <div className="mt-1 text-[11px] font-semibold text-[#c0261c]" role="alert">
            {f.fullNameError}
          </div>
        )}
      </div>

      <div>
        <label htmlFor="workEmail" className="mb-[6px] block text-xs font-semibold text-[#475467]">
          Work Email *
        </label>
        <input
          id="workEmail"
          type="email"
          inputMode="email"
          value={f.admin.email}
          onChange={(e) => f.setAdminField("email", e.target.value)}
          onBlur={() => f.blurAdminField("email")}
          aria-invalid={!!(f.emailFormatError || f.adminEmailError)}
          className={inputClass(!!(f.emailFormatError || f.adminEmailError))}
        />
        {(f.emailFormatError || f.adminEmailError) && (
          <div className="mt-1 text-[11px] font-semibold text-[#c0261c]" role="alert">
            {f.emailFormatError || f.adminEmailError}
          </div>
        )}
        <p className="m-0 mt-1 text-[11px] text-[#98a2b3]">This becomes your login username.</p>
      </div>

      <div>
        <label htmlFor="phone" className="mb-[6px] block text-xs font-semibold text-[#475467]">
          Phone Number
        </label>
        <input id="phone" type="tel" value={f.admin.phone} onChange={(e) => f.setAdminField("phone", e.target.value)} className={inputClass()} />
      </div>

      <div>
        <PasswordField
          id="signupPassword"
          label="Password *"
          value={f.admin.password}
          onChange={(v) => f.setAdminField("password", v)}
          onBlur={() => f.blurAdminField("password")}
          error={f.passwordError}
          showPassword={f.showPassword}
          onToggleShow={f.toggleShowPassword}
        />
        <PasswordStrengthBar password={f.admin.password} />
        <p className="m-0 mt-1.5 text-[11px] text-[#98a2b3]">Min 8 characters, at least one number.</p>
      </div>

      <PasswordField
        id="confirmPassword"
        label="Confirm Password *"
        value={f.admin.confirmPassword}
        onChange={(v) => f.setAdminField("confirmPassword", v)}
        onBlur={() => f.blurAdminField("confirmPassword")}
        error={f.confirmPasswordError}
        showPassword={f.showConfirmPassword}
        onToggleShow={f.toggleShowConfirmPassword}
      />

      <div className="mt-1 flex gap-2.5">
        <button
          type="button"
          onClick={f.backToCompany}
          className="rounded-[10px] border border-[#d5dae1] bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#475467] hover:bg-[#f4f6f8]"
        >
          Back
        </button>
        <button
          type="button"
          onClick={f.continueFromAdmin}
          disabled={f.checkingEmail}
          className="flex flex-1 items-center justify-center gap-2 rounded-[10px] border-none bg-[#2563eb] py-2.5 text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110 disabled:pointer-events-none disabled:opacity-60"
        >
          {f.checkingEmail ? "Checking…" : "Continue"}
        </button>
      </div>
    </div>
  )
}

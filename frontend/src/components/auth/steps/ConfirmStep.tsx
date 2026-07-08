import { Loader2 } from "lucide-react"
import type { UseSignupWizard } from "@/hooks/useSignupWizard"

export function ConfirmStep({ f }: { f: UseSignupWizard }) {
  const showTermsError = f.attemptedConfirm && !f.agreeToTerms

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-[12px] border border-[#e8ebef] bg-[#f8fafc] p-4">
        <div className="mb-3 text-[11px] font-bold tracking-[.05em] text-[#98a2b3] uppercase">Review</div>
        <div className="flex flex-col gap-2.5 text-[13.5px]">
          <div className="flex justify-between gap-3">
            <span className="text-[#64748b]">Company</span>
            <span className="font-semibold text-[#14171c]">{f.company.companyName}</span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-[#64748b]">Admin</span>
            <span className="font-semibold text-[#14171c]">{f.admin.fullName}</span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-[#64748b]">Login Email</span>
            <span className="truncate font-semibold text-[#14171c]">{f.admin.email}</span>
          </div>
        </div>
      </div>

      {f.submitError && (
        <div className="rounded-[10px] border border-[#f3cfcf] bg-[#fdf2f2] px-3.5 py-2.5 text-[13px] font-medium text-[#c0261c]" role="alert">
          {f.submitError}
        </div>
      )}

      <div>
        <label className="flex items-start gap-2.5 text-[13px] text-[#475467]">
          <input type="checkbox" checked={f.agreeToTerms} onChange={f.toggleAgreeToTerms} className="mt-0.5 size-[15px] flex-shrink-0 accent-[#2563eb]" />
          <span>
            I agree to the{" "}
            <a href="/terms" target="_blank" rel="noreferrer" className="font-semibold text-[#2563eb] hover:underline">
              Terms of Service
            </a>{" "}
            and{" "}
            <a href="/privacy" target="_blank" rel="noreferrer" className="font-semibold text-[#2563eb] hover:underline">
              Privacy Policy
            </a>
          </span>
        </label>
        {showTermsError && <div className="mt-1 text-[11px] font-semibold text-[#c0261c]">Please accept the Terms of Service to continue</div>}
      </div>

      <div className="mt-1 flex gap-2.5">
        <button
          type="button"
          onClick={f.backToAdmin}
          disabled={f.submitting}
          className="rounded-[10px] border border-[#d5dae1] bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#475467] hover:bg-[#f4f6f8] disabled:opacity-60"
        >
          Back
        </button>
        <button
          type="button"
          onClick={f.createAccount}
          disabled={f.submitting}
          className="flex flex-1 items-center justify-center gap-2 rounded-[10px] border-none bg-[#2563eb] py-2.5 text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110 disabled:pointer-events-none disabled:opacity-60"
        >
          {f.submitting && <Loader2 className="size-4 animate-spin" strokeWidth={2.4} />}
          {f.submitting ? "Creating account…" : "Create Account"}
        </button>
      </div>
    </div>
  )
}

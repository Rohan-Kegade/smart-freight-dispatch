import { Loader2, MailCheck } from "lucide-react"
import type { UseSignupWizard } from "@/hooks/useSignupWizard"

export function VerifyEmailStep({ f }: { f: UseSignupWizard }) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-[#eef4ff]">
        <MailCheck className="size-6 text-[#2563eb]" strokeWidth={2} />
      </div>
      <h1 className="m-0 mb-1.5 text-[20px] font-extrabold tracking-tight text-[#0f172a]">Verify your email</h1>
      <p className="m-0 mb-6 max-w-[340px] text-[13.5px] leading-relaxed text-[#64748b]">
        We've sent a verification link to <span className="font-semibold text-[#344054]">{f.createdEmail}</span>. Please check your inbox to activate your account.
      </p>

      <button
        type="button"
        onClick={f.resend}
        disabled={f.resendCooldown > 0 || f.resendSending}
        className="text-[12.5px] font-bold text-[#2563eb] hover:underline disabled:pointer-events-none disabled:text-[#98a2b3] disabled:no-underline"
      >
        {f.resendSending ? "Sending…" : f.resendCooldown > 0 ? `Resend verification email (${f.resendCooldown}s)` : "Resend verification email"}
      </button>

      <div className="mt-8 w-full rounded-[12px] border border-dashed border-[#d5dae1] bg-[#f8fafc] p-4">
        <p className="m-0 mb-2.5 text-[11px] font-bold tracking-[.04em] text-[#98a2b3] uppercase">Local development only</p>
        <p className="m-0 mb-3 text-[12px] leading-relaxed text-[#64748b]">Email sending is mocked. Use this to simulate clicking the verification link.</p>
        <button
          type="button"
          onClick={f.simulateVerify}
          disabled={f.verifying}
          className="flex w-full items-center justify-center gap-2 rounded-[10px] border-none bg-[#2563eb] py-2.5 text-[13px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110 disabled:pointer-events-none disabled:opacity-60"
        >
          {f.verifying && <Loader2 className="size-4 animate-spin" strokeWidth={2.4} />}
          {f.verifying ? "Verifying…" : "Simulate email verification"}
        </button>
      </div>
    </div>
  )
}

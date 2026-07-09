import { Link } from "react-router-dom"
import { ArrowLeft, Truck } from "lucide-react"
import { AuthLayout } from "@/components/auth/AuthLayout"
import { SignupStepper } from "@/components/auth/SignupStepper"
import { CompanyDetailsStep } from "@/components/auth/steps/CompanyDetailsStep"
import { AdminAccountStep } from "@/components/auth/steps/AdminAccountStep"
import { ConfirmStep } from "@/components/auth/steps/ConfirmStep"
import { VerifyEmailStep } from "@/components/auth/steps/VerifyEmailStep"
import { useSignupWizard } from "@/hooks/useSignupWizard"

const stepCopy = {
  company: { title: "Create your organization", subtitle: "Set up your company's workspace on Fleetline." },
  admin: { title: "Create the admin account", subtitle: "This will be the Super Admin for your organization." },
  confirm: { title: "Review & confirm", subtitle: "Almost done — check the details below." },
  verify: null,
} as const

export function Signup() {
  const f = useSignupWizard()
  const copy = stepCopy[f.step]

  return (
    <AuthLayout>
      <Link
        to="/"
        className="mb-5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#64748b] hover:text-[#0f172a]"
      >
        <ArrowLeft className="size-3.5" strokeWidth={2.2} />
        Back to home
      </Link>

      <Link to="/" className="mb-6 flex items-center gap-2.5 lg:hidden">
        <div className="flex size-9 flex-shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#2563eb] to-[#1e40af] shadow-[0_2px_8px_rgba(37,99,235,.35)]">
          <Truck className="size-5 text-white" strokeWidth={2} />
        </div>
        <span className="text-lg font-extrabold tracking-tight text-[#0f172a]">Fleetline</span>
      </Link>

      <SignupStepper current={f.step} />

      {copy && (
        <>
          <h1 className="m-0 mb-1.5 text-[20px] font-extrabold tracking-tight text-[#0f172a]">{copy.title}</h1>
          <p className="m-0 mb-6 text-[13.5px] text-[#64748b]">{copy.subtitle}</p>
        </>
      )}

      {f.step === "company" && <CompanyDetailsStep f={f} />}
      {f.step === "admin" && <AdminAccountStep f={f} />}
      {f.step === "confirm" && <ConfirmStep f={f} />}
      {f.step === "verify" && <VerifyEmailStep f={f} />}

      {f.step !== "verify" && (
        <p className="m-0 mt-6 text-center text-[12px] text-[#98a2b3]">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-[#2563eb] hover:underline">
            Sign in
          </Link>
        </p>
      )}
    </AuthLayout>
  )
}

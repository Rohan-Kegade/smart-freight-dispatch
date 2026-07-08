import { Check } from "lucide-react"
import { cn } from "@/lib/utils"
import type { SignupStep } from "@/hooks/useSignupWizard"

const steps: { key: SignupStep; label: string }[] = [
  { key: "company", label: "Company" },
  { key: "admin", label: "Admin Account" },
  { key: "confirm", label: "Confirm" },
  { key: "verify", label: "Verify Email" },
]

export function SignupStepper({ current }: { current: SignupStep }) {
  const currentIndex = steps.findIndex((s) => s.key === current)

  return (
    <div className="mb-7 flex items-center">
      {steps.map((s, i) => {
        const isDone = i < currentIndex
        const isCurrent = i === currentIndex
        return (
          <div key={s.key} className="flex flex-1 items-center last:flex-initial">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={cn(
                  "flex size-7 flex-shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                  isDone ? "bg-[#2563eb] text-white" : isCurrent ? "border-2 border-[#2563eb] text-[#2563eb]" : "border border-[#d5dae1] text-[#98a2b3]"
                )}
              >
                {isDone ? <Check className="size-3.5" strokeWidth={2.6} /> : i + 1}
              </div>
              <span className={cn("hidden text-center text-[10.5px] font-semibold whitespace-nowrap sm:block", isCurrent || isDone ? "text-[#344054]" : "text-[#98a2b3]")}>
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && <div className={cn("mx-1.5 h-[2px] flex-1", isDone ? "bg-[#2563eb]" : "bg-[#e2e8f0]")} />}
          </div>
        )
      })}
    </div>
  )
}

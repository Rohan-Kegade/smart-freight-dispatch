import { Eye, EyeOff } from "lucide-react"
import { cn } from "@/lib/utils"
import type { ReactNode } from "react"

interface PasswordFieldProps {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  onBlur?: () => void
  error?: string
  showPassword: boolean
  onToggleShow: () => void
  labelRightSlot?: ReactNode
}

export function PasswordField({ id, label, value, onChange, onBlur, error, showPassword, onToggleShow, labelRightSlot }: PasswordFieldProps) {
  return (
    <div>
      <div className="mb-[6px] flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-semibold text-[#475467]">
          {label}
        </label>
        {labelRightSlot}
      </div>
      <div
        className={cn(
          "flex items-center gap-1.5 rounded-[9px] border bg-white px-[11px] py-2.5 focus-within:border-[#2563eb] focus-within:ring-2 focus-within:ring-[#2563eb]/15",
          error ? "border-[#e6a3a3] bg-[#fffafa]" : "border-[#d5dae1]"
        )}
      >
        <input
          id={id}
          type={showPassword ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          autoComplete="current-password"
          aria-invalid={!!error}
          className="w-full min-w-0 border-none bg-transparent text-[13.5px] text-[#14171c] outline-none"
        />
        <button
          type="button"
          onClick={onToggleShow}
          className="flex-shrink-0 text-[#98a2b3] hover:text-[#475467]"
          title={showPassword ? "Hide password" : "Show password"}
          tabIndex={-1}
        >
          {showPassword ? <EyeOff className="size-4" strokeWidth={1.8} /> : <Eye className="size-4" strokeWidth={1.8} />}
        </button>
      </div>
      {error && (
        <div className="mt-1 text-[11px] font-semibold text-[#c0261c]" role="alert">
          {error}
        </div>
      )}
    </div>
  )
}

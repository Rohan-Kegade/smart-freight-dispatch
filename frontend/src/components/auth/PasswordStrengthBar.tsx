import { passwordStrength } from "@/lib/auth-utils"

export function PasswordStrengthBar({ password }: { password: string }) {
  if (!password) return null
  const s = passwordStrength(password)

  return (
    <div className="mt-1.5">
      <div className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-1 flex-1 rounded-full transition-colors" style={{ background: i < s.level ? s.color : "#e2e8f0" }} />
        ))}
      </div>
      <div className="mt-1 text-[11px] font-semibold" style={{ color: s.color }}>
        {s.label}
      </div>
    </div>
  )
}

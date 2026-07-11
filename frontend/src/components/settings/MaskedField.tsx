import { Eye, EyeOff } from "lucide-react"
import { useTranslation } from "react-i18next"

interface MaskedFieldProps {
  label: string
  value: string
  revealed: boolean
  onToggleReveal: () => void
  onChange: (v: string) => void
  placeholder?: string
}

export function MaskedField({ label, value, revealed, onToggleReveal, onChange, placeholder }: MaskedFieldProps) {
  const { t } = useTranslation("settings")
  return (
    <div>
      <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{label}</label>
      <div className="flex items-center gap-1.5 rounded-[9px] border border-[var(--border-default)] bg-[var(--surface-card)] px-[11px] py-2.5">
        <input
          type={revealed ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full min-w-0 border-none bg-transparent font-mono text-[13px] text-[var(--text-heading)] outline-none"
        />
        <button onClick={onToggleReveal} className="flex-shrink-0 text-[var(--text-subtle)] hover:text-[var(--text-body)]" title={revealed ? t("Hide") : t("Show")} type="button">
          {revealed ? <EyeOff className="size-4" strokeWidth={1.8} /> : <Eye className="size-4" strokeWidth={1.8} />}
        </button>
      </div>
    </div>
  )
}

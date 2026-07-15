import { useTranslation } from "react-i18next"

interface FieldLabelProps {
  label: string
  required?: boolean
  optional?: boolean
}

export function FieldLabel({ label, required, optional }: FieldLabelProps) {
  const { t } = useTranslation("common")
  return (
    <label className="mb-1.5 flex flex-wrap items-center gap-[7px] text-xs font-semibold text-[var(--text-body)]">
      {label}
      {required && <span className="text-[var(--status-red-fg)]">*</span>}
      {optional && <span className="text-[11px] font-medium text-[var(--text-subtle)]">{t("optional")}</span>}
    </label>
  )
}

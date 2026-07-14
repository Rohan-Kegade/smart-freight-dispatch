import { useTranslation } from "react-i18next"

interface FieldLabelProps {
  label: string
  required?: boolean
  optional?: boolean
  aiFilled?: boolean
  needsVerify?: boolean
}

export function FieldLabel({ label, required, optional, aiFilled, needsVerify }: FieldLabelProps) {
  const { t } = useTranslation("common")
  return (
    <label className="mb-1.5 flex flex-wrap items-center gap-[7px] text-xs font-semibold text-[var(--text-body)]">
      {label}
      {required && <span className="text-[var(--status-red-fg)]">*</span>}
      {optional && <span className="text-[11px] font-medium text-[var(--text-subtle)]">{t("optional")}</span>}
      {aiFilled && (
        <span className="inline-flex items-center gap-[3px] rounded-full bg-[var(--status-blue-bg)] px-[7px] py-0.5 text-[10px] font-bold text-[#4f46e5]">
          {t("aiFilled")}
        </span>
      )}
      {needsVerify && (
        <span className="inline-flex items-center gap-[3px] rounded-full bg-[var(--status-amber-bg)] px-[7px] py-0.5 text-[10px] font-bold text-[var(--status-amber-fg)]">
          {t("pleaseVerify")}
        </span>
      )}
    </label>
  )
}

import { useTranslation } from "react-i18next"

interface SettingsSaveBarProps {
  dirty: boolean
  saving: boolean
  onSave: () => void
  onCancel: () => void
  note?: string
}

export function SettingsSaveBar({ dirty, saving, onSave, onCancel, note }: SettingsSaveBarProps) {
  const { t } = useTranslation("settings")
  const { t: tCommon } = useTranslation("common")
  return (
    <div className="mt-8 flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-5">
      <span className="text-xs text-[var(--text-subtle)]">{note ?? (dirty ? t("You have unsaved changes") : t("No changes to save"))}</span>
      <div className="flex flex-shrink-0 gap-[9px]">
        <button
          onClick={onCancel}
          disabled={!dirty || saving}
          className="rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-2.5 text-[13.5px] font-semibold text-[var(--text-body)] hover:bg-[var(--surface-page)] disabled:pointer-events-none disabled:opacity-40"
        >
          {tCommon("cancel")}
        </button>
        <button
          onClick={onSave}
          disabled={saving}
          className="rounded-[10px] border-none bg-[var(--status-blue-dot)] px-[18px] py-2.5 text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110 disabled:opacity-60"
        >
          {saving ? tCommon("saving") : t("Save Changes")}
        </button>
      </div>
    </div>
  )
}

interface SettingsSaveBarProps {
  dirty: boolean
  saving: boolean
  onSave: () => void
  onCancel: () => void
  note?: string
}

export function SettingsSaveBar({ dirty, saving, onSave, onCancel, note }: SettingsSaveBarProps) {
  return (
    <div className="mt-8 flex items-center justify-between gap-3 border-t border-[#eef1f4] pt-5">
      <span className="text-xs text-[#98a2b3]">{note ?? (dirty ? "You have unsaved changes" : "No changes to save")}</span>
      <div className="flex flex-shrink-0 gap-[9px]">
        <button
          onClick={onCancel}
          disabled={!dirty || saving}
          className="rounded-[10px] border border-[#d5dae1] bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#475467] hover:bg-[#f4f6f8] disabled:pointer-events-none disabled:opacity-40"
        >
          Cancel
        </button>
        <button
          onClick={onSave}
          disabled={saving}
          className="rounded-[10px] border-none bg-[#2563eb] px-[18px] py-2.5 text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110 disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save Changes"}
        </button>
      </div>
    </div>
  )
}

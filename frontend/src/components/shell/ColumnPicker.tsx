import { useEffect, useRef, useState } from "react"
import { Columns3 } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import type { ColumnDef } from "@/hooks/useColumnVisibility"

interface ColumnPickerProps {
  columns: ColumnDef[]
  isVisible: (key: string) => boolean
  onToggle: (key: string) => void
  onReset: () => void
}

/** Show/hide toggle for a table's optional columns — the primary identity column and the
 *  actions column never appear here since callers simply don't include them in `columns`. */
export function ColumnPicker({ columns, isVisible, onToggle, onReset }: ColumnPickerProps) {
  const { t } = useTranslation("common")
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDocClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", onDocClick)
    return () => document.removeEventListener("mousedown", onDocClick)
  }, [open])

  const hiddenCount = columns.filter((c) => !isVisible(c.key)).length

  return (
    <div ref={rootRef} className="relative flex-shrink-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "inline-flex h-[38px] items-center gap-1.5 rounded-[10px] border px-3 text-[13px] font-semibold whitespace-nowrap",
          hiddenCount > 0
            ? "border-[var(--status-blue-dot)] bg-[var(--status-blue-bg)] text-[var(--status-blue-fg)]"
            : "border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-body)] hover:bg-[var(--surface-page)]"
        )}
      >
        <Columns3 className="size-[15px]" strokeWidth={2} />
        {t("columns")}
        {hiddenCount > 0 && (
          <span className="flex size-[16px] items-center justify-center rounded-full bg-[var(--status-blue-dot)] text-[10.5px] font-bold text-white">{hiddenCount}</span>
        )}
      </button>

      {open && (
        <div className="absolute top-[calc(100%+6px)] right-0 z-[120] w-[230px] rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-2 shadow-[0_16px_40px_rgba(16,24,40,.16)]">
          <div className="flex items-center justify-between px-1.5 pt-1 pb-2">
            <span className="text-[11px] font-bold tracking-[.04em] text-[var(--text-subtle)] uppercase">{t("columns")}</span>
            {hiddenCount > 0 && (
              <button type="button" onClick={onReset} className="border-none bg-transparent text-[11.5px] font-bold text-[var(--status-blue-dot)]">
                {t("reset")}
              </button>
            )}
          </div>
          <div className="flex max-h-[320px] flex-col gap-0.5 overflow-y-auto">
            {columns.map((c) => (
              <label
                key={c.key}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-[7px] text-[13px] font-medium text-[var(--text-body)] hover:bg-[var(--surface-page)]"
              >
                <input
                  type="checkbox"
                  checked={isVisible(c.key)}
                  onChange={() => onToggle(c.key)}
                  className="size-[15px] cursor-pointer accent-[#2563eb]"
                />
                {c.label}
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

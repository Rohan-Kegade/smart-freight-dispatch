import { useEffect, useState, type ReactNode } from "react"
import { FileSpreadsheet, FileText } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"

interface ExportMenuProps {
  onExportCsv: () => void
  onExportXlsx: () => void
  align?: "left" | "right"
  renderTrigger: (props: { onClick: () => void; open: boolean }) => ReactNode
}

/** Wraps an existing "Export" trigger button with a small dropdown offering CSV vs. Excel —
 *  the trigger's own markup/styling is untouched, only its onClick is redirected to toggle this. */
export function ExportMenu({ onExportCsv, onExportXlsx, align = "right", renderTrigger }: ExportMenuProps) {
  const [open, setOpen] = useState(false)
  const { t } = useTranslation("common")

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [open])

  return (
    <div className="relative">
      {renderTrigger({ onClick: () => setOpen((v) => !v), open })}
      {open && (
        <>
          <div className="fixed inset-0 z-[90]" onClick={() => setOpen(false)} />
          <div
            className={cn(
              "absolute top-[calc(100%+6px)] z-[100] w-[210px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-1.5 shadow-[0_12px_32px_rgba(16,24,40,.14)]",
              align === "right" ? "right-0" : "left-0"
            )}
          >
            <button
              onClick={() => {
                setOpen(false)
                onExportCsv()
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-semibold text-[var(--text-body)] hover:bg-[var(--surface-page)]"
            >
              <FileText className="size-[15px] flex-shrink-0 text-[var(--text-subtle)]" strokeWidth={2} />
              {t("exportAsCsv")}
            </button>
            <button
              onClick={() => {
                setOpen(false)
                onExportXlsx()
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-semibold text-[var(--text-body)] hover:bg-[var(--surface-page)]"
            >
              <FileSpreadsheet className="size-[15px] flex-shrink-0 text-[var(--text-subtle)]" strokeWidth={2} />
              {t("exportAsExcel")}
            </button>
          </div>
        </>
      )}
    </div>
  )
}

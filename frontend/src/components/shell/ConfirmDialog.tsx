import { useTranslation } from "react-i18next"
import { TriangleAlert } from "lucide-react"

interface ConfirmDialogProps {
  open: boolean
  title: string
  message: string
  confirmLabel: string
  cancelLabel?: string
  submitting?: boolean
  onConfirm: () => void
  onCancel: () => void
}

/** Generic destructive-action confirmation — used before delete flows across Master Data. */
export function ConfirmDialog({ open, title, message, confirmLabel, cancelLabel, submitting = false, onConfirm, onCancel }: ConfirmDialogProps) {
  const { t: tc } = useTranslation("common")
  if (!open) return null

  return (
    <>
      <div className="animate-in fade-in fixed inset-0 z-[190] bg-[rgba(8,12,20,.5)] duration-150" onClick={submitting ? undefined : onCancel} />
      <div className="animate-in zoom-in-95 fixed top-1/2 left-1/2 z-[200] w-[92vw] max-w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-[var(--surface-card)] p-[22px] shadow-[0_24px_60px_rgba(8,12,20,.3)] duration-150">
        <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-[var(--status-red-bg)]">
          <TriangleAlert className="size-5 text-[var(--status-red-fg)]" strokeWidth={2.2} />
        </div>
        <div className="mt-3.5 text-center text-[15.5px] font-extrabold tracking-tight">{title}</div>
        <div className="mt-1.5 text-center text-[13px] leading-relaxed text-[var(--text-subtle)]">{message}</div>
        <div className="mt-5 flex gap-2.5">
          <button
            onClick={onCancel}
            disabled={submitting}
            className="flex-1 rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] py-2.5 text-[13.5px] font-bold text-[var(--text-body)] hover:bg-[var(--surface-page)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {cancelLabel ?? tc("cancel")}
          </button>
          <button
            onClick={onConfirm}
            disabled={submitting}
            className="flex-1 rounded-[10px] border-none bg-[var(--status-red-dot)] py-2.5 text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(220,38,38,.3)] hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </>
  )
}

import { AlertTriangle } from "lucide-react"
import { cn } from "@/lib/utils"

interface ConfirmDialogProps {
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  tone?: "danger" | "warning"
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({ open, title, message, confirmLabel = "Confirm", tone = "warning", onConfirm, onCancel }: ConfirmDialogProps) {
  if (!open) return null

  const toneColor = tone === "danger" ? "#c0261c" : "#b45309"
  const toneBg = tone === "danger" ? "#fbe9e9" : "#fdf4e3"

  return (
    <>
      <div className="animate-in fade-in fixed inset-0 z-[190] bg-[rgba(8,12,20,.5)] duration-150" onClick={onCancel} />
      <div className="animate-in zoom-in-95 fixed top-1/2 left-1/2 z-[200] w-[92vw] max-w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-6 shadow-[0_24px_60px_rgba(8,12,20,.3)] duration-150">
        <div className={cn("mb-4 flex size-11 items-center justify-center rounded-full")} style={{ background: toneBg }}>
          <AlertTriangle className="size-5" strokeWidth={2} style={{ color: toneColor }} />
        </div>
        <h2 className="m-0 mb-1.5 text-[16px] font-extrabold tracking-tight text-[#0f172a]">{title}</h2>
        <p className="m-0 mb-5 text-[13.5px] leading-relaxed text-[#64748b]">{message}</p>
        <div className="flex justify-end gap-2.5">
          <button onClick={onCancel} className="rounded-[10px] border border-[#d5dae1] bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#475467] hover:bg-[#f4f6f8]">
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="rounded-[10px] border-none px-4 py-2.5 text-[13.5px] font-bold text-white shadow-sm hover:brightness-110"
            style={{ background: toneColor }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </>
  )
}

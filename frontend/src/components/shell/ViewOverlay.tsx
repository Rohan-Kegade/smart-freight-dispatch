import { useEffect, type ReactNode } from "react"
import { Pencil, X } from "lucide-react"

interface ViewOverlayProps {
  open: boolean
  onClose: () => void
  onEdit?: () => void
  editLabel?: string
  eyebrow: string
  title: ReactNode
  badge?: ReactNode
  children: ReactNode
}

/** Read-only "quick info" overlay for a single Master-data entity — distinct from the
 *  editable drawer opened by the Edit action, so View never lets the data be changed. */
export function ViewOverlay({ open, onClose, onEdit, editLabel = "Edit", eyebrow, title, badge, children }: ViewOverlayProps) {
  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [open])

  if (!open) return null

  return (
    <>
      <div className="animate-in fade-in fixed inset-0 z-[170] bg-[rgba(8,12,20,.5)] duration-150" onClick={onClose} />
      <div className="animate-in zoom-in-95 fixed top-1/2 left-1/2 z-[180] flex max-h-[88vh] w-[94vw] max-w-[720px] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl bg-[var(--surface-card)] shadow-[0_24px_60px_rgba(8,12,20,.3)] duration-150">
        <div className="flex flex-shrink-0 items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-[22px] py-[18px]">
          <div className="min-w-0">
            <div className="text-[11px] font-bold tracking-[.06em] text-[var(--text-subtle)] uppercase">{eyebrow}</div>
            <div className="mt-[5px] flex items-center gap-2.5">
              <h2 className="m-0 truncate font-mono text-lg font-extrabold tracking-tight">{title}</h2>
              {badge}
            </div>
          </div>
          <div className="flex flex-shrink-0 items-center gap-2">
            {onEdit && (
              <button
                onClick={onEdit}
                className="flex h-[30px] items-center gap-1.5 rounded-lg border-none bg-[var(--surface-page)] px-3 text-[12.5px] font-bold text-[var(--text-body)] hover:bg-[var(--border-subtle)]"
              >
                <Pencil className="size-[14px]" strokeWidth={2} />
                {editLabel}
              </button>
            )}
            <button
              onClick={onClose}
              className="flex size-[30px] flex-shrink-0 items-center justify-center rounded-lg border-none bg-[var(--surface-page)] text-[var(--text-muted)] hover:text-[var(--text-body)]"
            >
              <X className="size-[18px]" strokeWidth={2} />
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-5 overflow-y-auto px-[22px] py-5">{children}</div>
      </div>
    </>
  )
}

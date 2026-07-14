import { ArrowLeft } from "lucide-react"
import type { ReactNode } from "react"

interface DetailScreenProps {
  eyebrow: string
  title: ReactNode
  badge?: ReactNode
  onBack: () => void
  actions?: ReactNode
  children: ReactNode
}

/** Full-screen read-only "detail" panel for a single Master-data entity — replaces the list
 *  in-place (same pattern as the Requests page's RequestDetail), distinct from the editable
 *  drawer opened by the Edit action so viewing never lets the data be changed directly. */
export function DetailScreen({ eyebrow, title, badge, onBack, actions, children }: DetailScreenProps) {
  return (
    <div className="flex flex-col rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)]">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-[22px] py-[18px]">
        <div className="flex min-w-0 items-center gap-3">
          <button
            onClick={onBack}
            className="flex size-[34px] flex-shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-body)] hover:bg-[var(--surface-page)]"
          >
            <ArrowLeft className="size-[17px]" strokeWidth={2} />
          </button>
          <div className="min-w-0">
            <div className="text-[11px] font-bold tracking-[.06em] text-[var(--text-subtle)] uppercase">{eyebrow}</div>
            <div className="mt-[5px] flex items-center gap-2.5">
              <h2 className="m-0 truncate font-mono text-lg font-extrabold tracking-tight">{title}</h2>
              {badge}
            </div>
          </div>
        </div>
        {actions && <div className="flex flex-shrink-0 flex-wrap items-center gap-[9px]">{actions}</div>}
      </div>

      <div className="flex flex-col gap-5 px-[22px] py-5">{children}</div>
    </div>
  )
}

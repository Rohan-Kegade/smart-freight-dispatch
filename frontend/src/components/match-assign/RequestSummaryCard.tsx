import { ChevronDown, FileText, MoveRight } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import type { RequestSummary } from "@/types/match-assign"

interface RequestSummaryCardProps {
  summary: RequestSummary
  open: boolean
  onToggle: () => void
  onEdit: () => void
}

const categoryStyle = (label: string) =>
  label.startsWith("Perishable") ? { bg: "var(--status-cyan-bg)", color: "var(--status-cyan-fg)" } : { bg: "var(--status-amber-bg)", color: "var(--status-amber-fg)" }

export function RequestSummaryCard({ summary, open, onToggle, onEdit }: RequestSummaryCardProps) {
  const { t } = useTranslation("matchAssign")
  const req = summary

  return (
    <div className="overflow-hidden rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-[0_1px_2px_rgba(16,24,40,.04)]">
      <div className="flex cursor-pointer items-center justify-between gap-3.5 p-[14px_18px] px-[18px] py-[14px]" onClick={onToggle}>
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <div className="flex size-[34px] flex-shrink-0 items-center justify-center rounded-[9px] bg-[var(--border-subtle)] text-[var(--text-body)]">
            <FileText className="size-[18px]" strokeWidth={1.8} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[15px] font-extrabold tracking-tight">{req.client}</span>
              <span className="font-mono text-[11px] font-semibold text-[var(--text-subtle)]">{req.reqId}</span>
            </div>
            <div className="mt-0.5 overflow-hidden text-ellipsis whitespace-nowrap text-[12.5px] text-[var(--text-subtle)]">
              {req.pickup} → {req.drop} · {req.cargoShort}
            </div>
          </div>
        </div>
        <div className="flex flex-shrink-0 items-center gap-3">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onEdit()
            }}
            className="text-[12.5px] font-bold whitespace-nowrap"
          >
            {t("Edit request")}
          </a>
          <button className="flex size-8 flex-shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)]">
            <ChevronDown className={cn("size-4 text-[var(--text-subtle)] transition-transform", open && "rotate-180")} strokeWidth={2.2} />
          </button>
        </div>
      </div>

      {open && (
        <div className="animate-in fade-in slide-in-from-top-1 border-t border-[var(--border-subtle)] px-[18px] pt-0.5 pb-[18px] duration-150">
          <div className="mt-3.5 grid grid-cols-2 gap-x-[22px] gap-y-4 sm:grid-cols-3">
            <div>
              <div className="mb-1 text-[10px] font-bold tracking-[.05em] text-[var(--text-subtle)] uppercase">{t("Contact")}</div>
              <div className="text-[13.5px] font-semibold text-[var(--text-body)]">{req.contact}</div>
              <div className="mt-0.5 text-xs text-[var(--text-subtle)]">{req.phone}</div>
            </div>
            <div>
              <div className="mb-1 text-[10px] font-bold tracking-[.05em] text-[var(--text-subtle)] uppercase">{t("Cargo")}</div>
              <div className="text-[13.5px] font-semibold text-[var(--text-body)]">{req.cargo}</div>
              <div className="mt-[5px] flex flex-wrap gap-[5px]">
                {req.categories.map((c) => {
                  const cs = categoryStyle(c)
                  return (
                    <span key={c} className="rounded-full px-[9px] py-[3px] text-[11px] font-bold" style={{ background: cs.bg, color: cs.color }}>
                      {c}
                    </span>
                  )
                })}
              </div>
            </div>
            <div>
              <div className="mb-1 text-[10px] font-bold tracking-[.05em] text-[var(--text-subtle)] uppercase">{t("Weight / Volume")}</div>
              <div className="text-[13.5px] font-semibold text-[var(--text-body)]">{req.weight}</div>
              <div className="mt-0.5 text-xs text-[var(--text-subtle)]">{req.volume}</div>
            </div>
            <div>
              <div className="mb-1 text-[10px] font-bold tracking-[.05em] text-[var(--text-subtle)] uppercase">{t("Route")}</div>
              <div className="mt-0.5 flex items-center gap-[7px]">
                <span className="text-[13.5px] font-bold text-[var(--text-body)]">{req.pickup}</span>
                <MoveRight className="size-[15px] flex-shrink-0 text-[var(--text-subtle)]" strokeWidth={2} />
                <span className="text-[13.5px] font-bold text-[var(--text-body)]">{req.drop}</span>
              </div>
              <div className="mt-0.5 text-xs text-[var(--text-subtle)]">{req.distance}</div>
            </div>
            <div>
              <div className="mb-1 text-[10px] font-bold tracking-[.05em] text-[var(--text-subtle)] uppercase">{t("Pickup window")}</div>
              <div className="text-[13.5px] font-semibold text-[var(--text-body)]">{req.pickupTime}</div>
              <div className="mt-0.5 text-xs text-[var(--text-subtle)]">{t("Deliver by {{deliverBy}}", { deliverBy: req.deliverBy })}</div>
            </div>
            <div>
              <div className="mb-1 text-[10px] font-bold tracking-[.05em] text-[var(--text-subtle)] uppercase">{t("Client quoted rate")}</div>
              <div className="font-mono text-[17px] font-extrabold text-[var(--text-heading)]">{req.quoted}</div>
            </div>
            <div className="col-span-full">
              <div className="mb-1 text-[10px] font-bold tracking-[.05em] text-[var(--text-subtle)] uppercase">{t("Special handling")}</div>
              <div className="text-[13.5px] font-semibold text-[var(--text-body)]">{req.notes}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

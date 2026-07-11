import { ArrowRight, Plus, RotateCw } from "lucide-react"
import { useTranslation } from "react-i18next"
import type { UseDriverSchedule } from "@/hooks/useDriverSchedule"

interface DriverBlockPopoverProps {
  popover: NonNullable<UseDriverSchedule["popover"]>
  onClose: () => void
}

export function DriverBlockPopover({ popover, onClose }: DriverBlockPopoverProps) {
  const { t } = useTranslation("drivers")
  const isBlock = popover.kind === "block"

  return (
    <>
      <div className="fixed inset-0 z-[150]" onClick={onClose} />
      <div
        className="animate-in fade-in zoom-in-95 fixed z-[160] w-80 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-4 shadow-[0_16px_48px_rgba(8,12,20,.24)] duration-150"
        style={{ left: popover.x, top: popover.y }}
      >
        {isBlock ? (
          <>
            <div className="mb-3 flex items-start justify-between gap-2.5">
              <div className="min-w-0">
                {popover.reqId && <div className="font-mono text-[11px] font-semibold text-[var(--text-subtle)]">{popover.reqId}</div>}
                <div className="mt-0.5 text-base font-extrabold tracking-tight">{popover.client ?? popover.driverName}</div>
                {popover.client && <div className="text-xs text-[var(--text-subtle)]">{popover.driverName}</div>}
              </div>
              <div className="flex flex-shrink-0 items-center gap-1.5">
                {popover.recurring && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--status-violet-bg)] px-2 py-[3px] text-[10.5px] font-bold text-[var(--status-violet-fg)]">
                    <RotateCw className="size-[11px]" strokeWidth={2.6} />
                    {t("Recurring")}
                  </span>
                )}
                <span
                  className="inline-flex items-center gap-1.5 rounded-full py-[3px] pr-[9px] pl-[7px] text-[11px] font-bold whitespace-nowrap"
                  style={{ background: popover.statusBg, color: popover.statusColor }}
                >
                  {popover.statusLabel}
                </span>
              </div>
            </div>

            {popover.isLeave || popover.isRest ? (
              <>
                <div className="mb-3 flex items-center justify-between gap-2.5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-sidebar)] px-3 py-2.5">
                  <span className="text-xs font-semibold text-[var(--text-subtle)]">{popover.isLeave ? t("Period") : t("Window")}</span>
                  <span className="font-mono text-[13px] font-semibold text-[var(--text-heading)]">{popover.isLeave ? popover.periodLabel : popover.windowLabel}</span>
                </div>
                <p className="text-[12.5px] leading-[1.55] text-[var(--text-muted)]">
                  {popover.isLeave
                    ? t("Driver is on leave for this period and cannot be booked or reassigned.")
                    : t("Mandatory rest period, automatically scheduled after a duty block to satisfy duty-hour rules.")}
                </p>
              </>
            ) : (
              <>
                <div className="mb-3 flex items-center gap-2 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-sidebar)] px-3 py-2.5">
                  <span className="text-[13px] font-bold text-[var(--text-heading)]">{popover.origin}</span>
                  <ArrowRight className="size-4 flex-shrink-0 text-[var(--text-subtle)]" strokeWidth={2} />
                  <span className="text-[13px] font-bold text-[var(--text-heading)]">{popover.dest}</span>
                </div>

                <div className="grid grid-cols-2 gap-x-3.5 gap-y-[11px]">
                  {popover.fields.map((f) => (
                    <div key={f.label}>
                      <div className="text-[10px] font-bold tracking-[.05em] text-[var(--text-subtle)] uppercase">{f.label}</div>
                      <div className="mt-0.5 text-[13px] font-semibold text-[var(--text-body)]">{f.value}</div>
                    </div>
                  ))}
                </div>
              </>
            )}

            <div className="mt-3.5 border-t border-[var(--border-subtle)] pt-3">
              <div className="mb-1.5 flex items-center justify-between text-[11.5px] font-semibold text-[var(--text-muted)]">
                <span>{t("Duty hours today")}</span>
                <span className="font-mono">{popover.dutyHours.toFixed(1)} / 10 h</span>
              </div>
              <div className="h-[5px] overflow-hidden rounded-full bg-[var(--border-subtle)]">
                <span className="block h-full rounded-full" style={{ width: `${popover.dutyPct}%`, background: popover.dutyPct >= 80 ? "var(--status-amber-dot)" : "var(--status-blue-dot)" }} />
              </div>
            </div>

            {popover.canAct && (
              <div className="mt-4 flex gap-2">
                {!popover.isCompleted && (
                  <button
                    onClick={popover.onReassign}
                    className="flex-1 rounded-[9px] border-none bg-[var(--status-blue-dot)] py-2.5 text-[13px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110"
                  >
                    {t("Reassign vehicle")}
                  </button>
                )}
                <button
                  onClick={popover.onViewTrip}
                  className="flex-1 rounded-[9px] border border-[var(--border-default)] bg-[var(--surface-card)] py-2.5 text-[13px] font-bold text-[var(--text-body)] hover:bg-[var(--surface-page)]"
                >
                  {t("View trip")}
                </button>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="mb-2.5 flex items-center gap-[9px]">
              <div className="flex size-8 flex-shrink-0 items-center justify-center rounded-[9px] bg-[var(--status-green-bg)] text-[var(--status-green-fg)]">
                <Plus className="size-[18px]" strokeWidth={2.2} />
              </div>
              <div>
                <div className="text-[15px] font-extrabold tracking-tight">{t("Create request")}</div>
                <div className="text-xs text-[var(--text-subtle)]">{t("Driver is idle in this window")}</div>
              </div>
            </div>

            <div className="mb-3.5 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2.5 rounded-[9px] border border-[var(--border-subtle)] bg-[var(--surface-sidebar)] px-3 py-2.5">
                <span className="text-xs font-semibold text-[var(--text-subtle)]">{t("Driver")}</span>
                <span className="text-[13px] font-semibold text-[var(--text-heading)]">{popover.driverName}</span>
              </div>
              <div className="flex items-center justify-between gap-2.5 rounded-[9px] border border-[var(--border-subtle)] bg-[var(--surface-sidebar)] px-3 py-2.5">
                <span className="text-xs font-semibold text-[var(--text-subtle)]">{t("Slot")}</span>
                <span className="text-[13px] font-semibold text-[var(--text-heading)]">{popover.slotLabel}</span>
              </div>
            </div>

            <button
              onClick={popover.onCreate}
              className="w-full rounded-[10px] border-none bg-[var(--status-blue-dot)] py-[11px] text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110"
            >
              {t("Pre-fill new request →")}
            </button>
          </>
        )}
      </div>
    </>
  )
}

import { Check, Sparkles } from "lucide-react"
import { useTranslation } from "react-i18next"
import { ago, exceptionTypeMeta, severityMeta } from "@/lib/trip-tracking-utils"
import type { TripException } from "@/types/trip-tracking"

interface ExceptionsListProps {
  openExceptions: TripException[]
  noOpenExc: boolean
  hasResolvedSection: boolean
  resolvedExceptions: TripException[]
  onNotify: (e: TripException) => void
  onReassign: (e: TripException) => void
  onView: (e: TripException) => void
  onResolve: (id: string) => void
}

function ExceptionCard({
  e,
  onNotify,
  onReassign,
  onView,
  onResolve,
}: {
  e: TripException
  onNotify: (e: TripException) => void
  onReassign: (e: TripException) => void
  onView: (e: TripException) => void
  onResolve: (id: string) => void
}) {
  const { t } = useTranslation("tripTracking")
  const tm = exceptionTypeMeta[e.type]
  const sm = severityMeta[e.sev]
  const stop = (fn: () => void) => (evt: React.MouseEvent) => {
    evt.stopPropagation()
    fn()
  }

  return (
    <div
      className="animate-in fade-in relative flex overflow-hidden rounded-[13px] border bg-[var(--surface-card)] shadow-[0_1px_3px_rgba(16,24,40,.05)] duration-200"
      style={{ borderColor: e.sev === "critical" ? "#f3cfcf" : "var(--border-subtle)" }}
    >
      <div className="w-1 flex-shrink-0" style={{ background: sm.accent }} />
      <div className="min-w-0 flex-1 p-[17px]">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex min-w-0 flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 text-[12.5px] font-extrabold text-[var(--text-heading)]">
              <tm.icon className="size-3.5" strokeWidth={2.2} style={{ color: sm.color }} />
              {t(tm.label)}
            </span>
            <span
              className="rounded-full px-[9px] py-[3px] text-[10.5px] font-bold tracking-[.03em] uppercase"
              style={{ color: sm.color, background: sm.bg }}
            >
              {t(sm.label)}
            </span>
            <span className="text-[11.5px] text-[var(--text-subtle)]">{t("Raised {{time}}", { time: ago(e.raisedMin, t) })}</span>
          </div>
          <span className="rounded-full bg-[var(--surface-page)] px-2.5 py-1 text-[11.5px] whitespace-nowrap text-[var(--text-muted)]">
            <span className="font-mono font-semibold">{e.tripId}</span> · {e.client}
          </span>
        </div>

        <div className="mb-2 text-[13px] leading-[1.55] text-[var(--text-body)]">{e.description}</div>

        <div className="mb-[11px] flex items-center gap-[7px] text-xs font-semibold text-[var(--text-subtle)]">
          <span className="font-mono">{e.vehicle}</span>
          <span>·</span>
          <span>{e.driver}</span>
        </div>

        <div className="mb-[13px] flex gap-2.5 rounded-[10px] border border-[var(--status-blue-bg)] bg-gradient-to-b from-[#f7f8ff] to-[#f9f9fd] px-3 py-2.5">
          <span className="mt-px flex size-5 flex-shrink-0 items-center justify-center rounded-[6px] bg-gradient-to-br from-[#6366f1] to-[#4f46e5] text-white">
            <Sparkles className="size-3" strokeWidth={2} />
          </span>
          <span className="text-[12.5px] leading-[1.5] text-[var(--text-body)]">
            <strong className="font-bold text-[#4f46e5]">{t("Suggested:")}</strong> {e.suggestion}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={stop(() => onNotify(e))}
            className="rounded-[9px] border-none bg-[var(--status-blue-dot)] px-[13px] py-2 text-[12.5px] font-bold text-white shadow-[0_2px_6px_rgba(37,99,235,.28)] hover:brightness-110"
          >
            {t("Notify client")}
          </button>
          <button onClick={stop(() => onReassign(e))} className="rounded-[9px] border border-[var(--border-default)] bg-[var(--surface-card)] px-[13px] py-2 text-[12.5px] font-bold text-[var(--text-body)]">
            {t("Reassign vehicle")}
          </button>
          <button onClick={stop(() => onView(e))} className="rounded-[9px] border border-[var(--border-default)] bg-[var(--surface-card)] px-[13px] py-2 text-[12.5px] font-bold text-[var(--text-body)]">
            {t("View trip")}
          </button>
          <div className="flex-1" />
          <button
            onClick={stop(() => onResolve(e.id))}
            className="inline-flex items-center gap-1.5 rounded-[9px] border border-[var(--status-green-bg)] bg-[var(--status-green-bg)] px-[13px] py-2 text-[12.5px] font-bold text-[var(--status-green-fg)] hover:bg-[var(--status-green-bg)]"
          >
            <Check className="size-3.5" strokeWidth={2.4} />
            {t("Mark resolved")}
          </button>
        </div>
      </div>
    </div>
  )
}

export function ExceptionsList({ openExceptions, noOpenExc, hasResolvedSection, resolvedExceptions, onNotify, onReassign, onView, onResolve }: ExceptionsListProps) {
  const { t } = useTranslation("tripTracking")
  return (
    <div className="flex flex-col gap-3">
      {openExceptions.map((e) => (
        <ExceptionCard key={e.id} e={e} onNotify={onNotify} onReassign={onReassign} onView={onView} onResolve={onResolve} />
      ))}

      {noOpenExc && (
        <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-6 py-14 text-center">
          <div className="inline-flex size-14 items-center justify-center rounded-2xl bg-[var(--status-green-bg)] text-[var(--status-green-dot)]">
            <Check className="size-[26px]" strokeWidth={2} />
          </div>
          <div className="mt-3 text-[15px] font-extrabold">{t("Inbox zero — no open exceptions")}</div>
          <div className="mt-[5px] text-[13px] text-[var(--text-subtle)]">{t("Every active issue has been resolved. Nice work.")}</div>
        </div>
      )}

      {hasResolvedSection && (
        <>
          <div className="mt-2 mb-[-2px] text-[11px] font-bold tracking-[.05em] text-[var(--text-subtle)] uppercase">
            {t("Resolved · {{count}}", { count: resolvedExceptions.length })}
          </div>
          {resolvedExceptions.map((e) => {
            const tm = exceptionTypeMeta[e.type]
            return (
              <div key={e.id} className="flex items-center gap-[11px] rounded-[11px] border border-[var(--border-subtle)] bg-[var(--surface-page)] px-3.5 py-[11px] opacity-85">
                <span className="flex size-[22px] flex-shrink-0 items-center justify-center rounded-full bg-[var(--status-green-dot)] text-white">
                  <Check className="size-3" strokeWidth={3} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-[7px]">
                    <span className="text-[12.5px] font-bold text-[var(--text-muted)]">{t(tm.label)}</span>
                    <span className="font-mono text-[11.5px] text-[var(--text-subtle)]">{e.tripId}</span>
                  </div>
                  <div className="mt-0.5 overflow-hidden text-xs text-ellipsis whitespace-nowrap text-[var(--text-subtle)]">{e.description}</div>
                </div>
                <span className="text-[11.5px] whitespace-nowrap text-[var(--text-subtle)]">{t("Resolved {{time}}", { time: ago(e.resolvedMin ?? 0, t) })}</span>
              </div>
            )
          })}
        </>
      )}
    </div>
  )
}

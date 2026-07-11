import { useEffect, useMemo, useState } from "react"
import { CalendarCheck, X } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { useScheduledRouteForm } from "@/hooks/useScheduledRouteForm"
import { errorMessage } from "@/services/apiClient"
import { RouteInfoTab } from "@/components/scheduled-route/tabs/RouteInfoTab"
import { RecurrenceAssignmentTab } from "@/components/scheduled-route/tabs/RecurrenceAssignmentTab"
import { checkAssignmentConflicts, expandRecurrence, formToRoutePayload } from "@/lib/scheduled-route-utils"
import type { Client } from "@/types/client"
import type { Vehicle } from "@/types/vehicle"
import type { Driver } from "@/types/driver"
import type { ScheduledRoute } from "@/types/scheduled-route"

interface NewScheduledRouteModalProps {
  open: boolean
  clients: Client[]
  vehicles: Vehicle[]
  drivers: Driver[]
  existingRoutes: ScheduledRoute[]
  onClose: () => void
  onCreated: (route: ScheduledRoute) => void
}

type ModalTab = "info" | "recurrence"

export function NewScheduledRouteModal({ open, clients, vehicles, drivers, existingRoutes, onClose, onCreated }: NewScheduledRouteModalProps) {
  const { t } = useTranslation("contracts")
  const { t: tc } = useTranslation("common")
  const rf = useScheduledRouteForm()
  const [tab, setTab] = useState<ModalTab>("info")
  const [attempted, setAttempted] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    rf.resetForm()
    setTab("info")
    setAttempted(false)
    setSubmitError(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const conflictWarnings = useMemo(() => checkAssignmentConflicts(rf.form, existingRoutes, null), [rf.form, existingRoutes])

  const preview = useMemo(() => {
    if (!rf.form.startDate || !rf.form.departureTime || !rf.form.estimatedDurationMinutes) return null
    if (rf.form.pattern !== "daily" && rf.form.daysOfWeek.length === 0) return null
    const horizon = 30
    const draft: ScheduledRoute = {
      id: "PREVIEW",
      createdAt: "",
      updatedAt: "",
      createdBy: "",
      exceptions: [],
      ...formToRoutePayload(rf.form),
      generationHorizonDays: horizon,
    }
    const from = new Date().toISOString().slice(0, 10)
    const to = new Date(Date.now() + horizon * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    const instances = expandRecurrence(draft, from, to).filter((i) => i.status !== "cancelled")
    if (instances.length === 0) return { count: 0, first: null, last: null }
    return { count: instances.length, first: instances[0].date, last: instances[instances.length - 1].date }
  }, [rf.form])

  if (!open) return null

  const hasErrors = Object.keys(rf.errors).length > 0

  const handleCreate = async () => {
    setAttempted(true)
    setSubmitError(null)
    try {
      const created = await rf.submit()
      if (!created) return
      onCreated(created)
    } catch (err) {
      setSubmitError(errorMessage(err))
    }
  }

  return (
    <>
      <div className="animate-in fade-in fixed inset-0 z-[170] bg-[rgba(8,12,20,.5)] duration-150" onClick={onClose} />
      <div className="animate-in zoom-in-95 fixed top-1/2 left-1/2 z-[180] flex max-h-[88vh] w-[94vw] max-w-[640px] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl bg-[var(--surface-card)] shadow-[0_24px_60px_rgba(8,12,20,.3)] duration-150">
        <div className="flex flex-shrink-0 items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-[22px] py-[18px]">
          <div>
            <div className="text-[17px] font-extrabold tracking-tight">{t("New Scheduled Route")}</div>
            <div className="mt-0.5 text-[12.5px] text-[var(--text-subtle)]">{t("Defines a recurring commitment — individual trips generate automatically.")}</div>
          </div>
          <button onClick={onClose} className="flex size-[30px] flex-shrink-0 items-center justify-center rounded-lg border-none bg-[var(--surface-page)] text-[var(--text-muted)]">
            <X className="size-[18px]" strokeWidth={2} />
          </button>
        </div>

        <div className="flex flex-shrink-0 gap-0.5 border-b border-[var(--border-subtle)] px-[22px]">
          {(
            [
              { key: "info" as const, label: t("Route Info") },
              { key: "recurrence" as const, label: t("Recurrence & Assignment") },
            ]
          ).map((tab_) => (
            <button
              key={tab_.key}
              onClick={() => setTab(tab_.key)}
              className={cn(
                "border-none bg-transparent px-3 py-[11px] text-[13px] font-bold whitespace-nowrap",
                tab === tab_.key ? "text-[var(--status-blue-dot)] shadow-[inset_0_-2px_0_#2563eb]" : "text-[var(--text-subtle)]"
              )}
            >
              {tab_.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-[22px] py-5">
          {tab === "info" ? (
            <RouteInfoTab form={rf.form} errors={attempted ? rf.errors : {}} setFormField={rf.setFormField} toggleCategory={rf.toggleCategory} clients={clients} />
          ) : (
            <RecurrenceAssignmentTab
              form={rf.form}
              errors={attempted ? rf.errors : {}}
              setFormField={rf.setFormField}
              toggleDayOfWeek={rf.toggleDayOfWeek}
              vehicles={vehicles}
              drivers={drivers}
              conflictWarnings={conflictWarnings}
            />
          )}

          <div className="mt-5 rounded-[12px] border border-[var(--status-blue-bg)] bg-[var(--status-blue-bg)] px-4 py-3.5">
            <div className="mb-1 flex items-center gap-2 text-[13px] font-bold text-[var(--status-blue-fg)]">
              <CalendarCheck className="size-4 flex-shrink-0" strokeWidth={2} />
              {t("Generation preview")}
            </div>
            {preview === null ? (
              <div className="text-[12.5px] text-[var(--text-body)]">{t("Fill in the start date, days and departure time to see what this rule will generate.")}</div>
            ) : preview.count === 0 ? (
              <div className="text-[12.5px] text-[var(--text-body)]">{t("No trips would generate in the next 30 days with these settings.")}</div>
            ) : (
              <div className="text-[12.5px] text-[var(--text-body)]">
                {t("This will generate")} <span className="font-mono font-bold">{preview.count}</span> {t("trips over the next 30 days — first on")}{" "}
                <span className="font-semibold">{preview.first}</span>, {t("last on")} <span className="font-semibold">{preview.last}</span>.
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-shrink-0 items-center justify-between gap-3 border-t border-[var(--border-subtle)] px-[22px] py-3.5">
          {submitError ? (
            <span className="text-xs font-semibold text-[var(--status-red-fg)]">{submitError}</span>
          ) : attempted && hasErrors ? (
            <span className="text-xs font-semibold text-[var(--status-red-fg)]">{t("{{count}} field(s) need attention", { count: Object.keys(rf.errors).length })}</span>
          ) : (
            <span className="text-xs text-[var(--text-subtle)]">{t("Fields marked * are required")}</span>
          )}
          <div className="flex flex-shrink-0 gap-[9px]">
            <button onClick={onClose} className="rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-2.5 text-[13.5px] font-semibold text-[var(--text-body)] hover:bg-[var(--surface-page)]">
              {tc("cancel")}
            </button>
            <button
              onClick={handleCreate}
              disabled={rf.submitting}
              className="rounded-[10px] border-none bg-[var(--status-blue-dot)] px-[18px] py-2.5 text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110 disabled:opacity-60"
            >
              {rf.submitting ? t("Creating…") : t("Create Route")}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

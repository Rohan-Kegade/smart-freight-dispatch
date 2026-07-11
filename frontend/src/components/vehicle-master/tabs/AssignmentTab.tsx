import { useTranslation } from "react-i18next"
import type { VehicleForm } from "@/types/vehicle"

interface AssignmentTabProps {
  form: VehicleForm
}

const miniTh = "px-3 py-[9px] text-left text-[10.5px] font-bold tracking-[.04em] text-[var(--text-subtle)] uppercase"
const miniTd = "px-3 py-[9px] align-top text-[12.5px] text-[var(--text-body)]"

export function AssignmentTab({ form }: AssignmentTabProps) {
  const { t } = useTranslation("fleet")
  const { t: tc } = useTranslation("common")
  const util = form.util

  return (
    <>
      <div className="mb-[18px] grid grid-cols-3 gap-2.5">
        <div className="rounded-[11px] border border-[var(--border-subtle)] bg-[var(--surface-sidebar)] p-3.5">
          <div className="font-mono text-[22px] font-semibold">{util.trips}</div>
          <div className="mt-[3px] text-[11px] text-[var(--text-subtle)]">{t("Trips this month")}</div>
        </div>
        <div className="rounded-[11px] border border-[var(--border-subtle)] bg-[var(--surface-sidebar)] p-3.5">
          <div className="font-mono text-[22px] font-semibold">{util.km.toLocaleString()}</div>
          <div className="mt-[3px] text-[11px] text-[var(--text-subtle)]">{t("km this month")}</div>
        </div>
        <div className="rounded-[11px] border border-[var(--border-subtle)] bg-[var(--surface-sidebar)] p-3.5">
          <div className="font-mono text-[22px] font-semibold">{util.idleDays}</div>
          <div className="mt-[3px] text-[11px] text-[var(--text-subtle)]">{t("Idle days")}</div>
        </div>
      </div>

      <div className="mb-2.5 text-xs font-bold tracking-[.05em] text-[var(--text-body)] uppercase">{t("Recent Trips")}</div>
      {form.trips.length > 0 ? (
        <div className="overflow-hidden rounded-[11px] border border-[var(--border-subtle)]">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-[var(--surface-sidebar)]">
                <th className={miniTh}>{tc("date")}</th>
                <th className={miniTh}>{t("Route")}</th>
                <th className={miniTh}>{t("Driver")}</th>
                <th className={`${miniTh} text-right`}>{t("Dist.")}</th>
                <th className={`${miniTh} text-right`}>{tc("status")}</th>
              </tr>
            </thead>
            <tbody>
              {form.trips.map((trip, i) => (
                <tr key={i} className="border-t border-[var(--border-subtle)]">
                  <td className={`${miniTd} font-mono text-[11.5px] whitespace-nowrap`}>{trip.date}</td>
                  <td className={`${miniTd} font-semibold text-[var(--text-body)]`}>{trip.route}</td>
                  <td className={miniTd}>{trip.driver}</td>
                  <td className={`${miniTd} font-mono text-right whitespace-nowrap`}>{trip.distance}</td>
                  <td className={`${miniTd} text-right`}>
                    <span
                      className="rounded-md px-2 py-0.5 text-[11px] font-bold whitespace-nowrap"
                      style={
                        trip.status === "Delayed"
                          ? { background: "var(--status-red-bg)", color: "var(--status-red-fg)" }
                          : { background: "var(--status-green-bg)", color: "var(--status-green-fg)" }
                      }
                    >
                      {t(trip.status)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-[11px] border border-dashed border-[var(--border-subtle)] p-6 text-center text-[12.5px] text-[var(--text-subtle)]">
          {t("No assignment history yet.")}
        </div>
      )}
    </>
  )
}

import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { ToggleSwitch } from "@/components/vehicle-master/ToggleSwitch"
import type { VehicleForm } from "@/types/vehicle"

interface MaintenanceTabProps {
  form: VehicleForm
  setFormField: <K extends keyof VehicleForm>(key: K, value: VehicleForm[K]) => void
  toggleMaintenanceStatus: () => void
}

const inputClass = "w-full rounded-[9px] border border-[var(--border-default)] bg-[var(--surface-card)] px-[11px] py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none"
const miniTh = "px-3 py-[9px] text-left text-[10.5px] font-bold tracking-[.04em] text-[var(--text-subtle)] uppercase"
const miniTd = "px-3 py-[9px] align-top text-[12.5px] text-[var(--text-body)]"

export function MaintenanceTab({ form, setFormField, toggleMaintenanceStatus }: MaintenanceTabProps) {
  const { t } = useTranslation("fleet")
  const { t: tc } = useTranslation("common")
  const maintOn = form.status === "maintenance"

  return (
    <>
      <div
        className={cn(
          "flex items-center justify-between gap-3.5 rounded-xl border px-4 py-3.5",
          maintOn ? "border-[var(--status-amber-bg)] bg-[var(--status-amber-bg)]" : "border-[var(--border-subtle)] bg-[var(--surface-sidebar)]"
        )}
      >
        <div>
          <div className="text-[13.5px] font-bold text-[var(--text-heading)]">{t("Under Maintenance")}</div>
          <div className="mt-0.5 text-xs text-[var(--text-subtle)]">{t("Removes vehicle from the matching pool immediately.")}</div>
        </div>
        <ToggleSwitch on={maintOn} onToggle={toggleMaintenanceStatus} />
      </div>

      <div className="mt-[18px] grid grid-cols-1 gap-3.5 min-[500px]:grid-cols-2">
        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Last Service Date")}</label>
          <input
            type="date"
            value={form.lastServiceDate}
            onChange={(e) => setFormField("lastServiceDate", e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Odometer at Service (km)")}</label>
          <input
            type="number"
            value={form.lastOdo}
            onChange={(e) => setFormField("lastOdo", e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Next Service Due (date)")}</label>
          <input
            type="date"
            value={form.nextServiceDate}
            onChange={(e) => setFormField("nextServiceDate", e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Next Service Due (km)")}</label>
          <input
            type="number"
            value={form.nextKm}
            onChange={(e) => setFormField("nextKm", e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div className="my-[22px] text-xs font-bold tracking-[.05em] text-[var(--text-body)] uppercase">{t("Maintenance History")}</div>
      {form.maintHistory.length > 0 ? (
        <div className="overflow-hidden rounded-[11px] border border-[var(--border-subtle)]">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-[var(--surface-sidebar)]">
                <th className={miniTh}>{tc("date")}</th>
                <th className={miniTh}>{t("Service")}</th>
                <th className={`${miniTh} text-right`}>{t("Cost")}</th>
              </tr>
            </thead>
            <tbody>
              {form.maintHistory.map((m, i) => (
                <tr key={i} className="border-t border-[var(--border-subtle)]">
                  <td className={`${miniTd} font-mono text-[11.5px] whitespace-nowrap`}>{m.date}</td>
                  <td className={miniTd}>
                    <div className="font-semibold text-[var(--text-body)]">{m.type}</div>
                    <div className="text-[11px] text-[var(--text-subtle)]">{m.notes}</div>
                  </td>
                  <td className={`${miniTd} font-mono text-right whitespace-nowrap`}>{m.cost}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-[11px] border border-dashed border-[var(--border-subtle)] p-6 text-center text-[12.5px] text-[var(--text-subtle)]">
          {t("No maintenance history yet.")}
        </div>
      )}
    </>
  )
}

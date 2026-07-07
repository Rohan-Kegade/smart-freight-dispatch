import { cn } from "@/lib/utils"
import { ToggleSwitch } from "@/components/vehicle-master/ToggleSwitch"
import type { VehicleForm } from "@/types/vehicle"

interface MaintenanceTabProps {
  form: VehicleForm
  setFormField: <K extends keyof VehicleForm>(key: K, value: VehicleForm[K]) => void
  toggleMaintenanceStatus: () => void
}

const inputClass = "w-full rounded-[9px] border border-[#d5dae1] bg-white px-[11px] py-2.5 text-[13.5px] text-[#14171c] outline-none"
const miniTh = "px-3 py-[9px] text-left text-[10.5px] font-bold tracking-[.04em] text-[#8b96a5] uppercase"
const miniTd = "px-3 py-[9px] align-top text-[12.5px] text-[#475467]"

export function MaintenanceTab({ form, setFormField, toggleMaintenanceStatus }: MaintenanceTabProps) {
  const maintOn = form.status === "maintenance"

  return (
    <>
      <div
        className={cn(
          "flex items-center justify-between gap-3.5 rounded-xl border px-4 py-3.5",
          maintOn ? "border-[#f0d9ab] bg-[#fbf1e0]" : "border-[#eef1f4] bg-[#f8fafc]"
        )}
      >
        <div>
          <div className="text-[13.5px] font-bold text-[#14171c]">Under Maintenance</div>
          <div className="mt-0.5 text-xs text-[#98a2b3]">Removes vehicle from the matching pool immediately.</div>
        </div>
        <ToggleSwitch on={maintOn} onToggle={toggleMaintenanceStatus} />
      </div>

      <div className="mt-[18px] grid grid-cols-1 gap-3.5 min-[500px]:grid-cols-2">
        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Last Service Date</label>
          <input
            type="date"
            value={form.lastServiceDate}
            onChange={(e) => setFormField("lastServiceDate", e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Odometer at Service (km)</label>
          <input
            type="number"
            value={form.lastOdo}
            onChange={(e) => setFormField("lastOdo", e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Next Service Due (date)</label>
          <input
            type="date"
            value={form.nextServiceDate}
            onChange={(e) => setFormField("nextServiceDate", e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Next Service Due (km)</label>
          <input
            type="number"
            value={form.nextKm}
            onChange={(e) => setFormField("nextKm", e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div className="my-[22px] text-xs font-bold tracking-[.05em] text-[#475467] uppercase">Maintenance History</div>
      {form.maintHistory.length > 0 ? (
        <div className="overflow-hidden rounded-[11px] border border-[#e8ebef]">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-[#f8fafc]">
                <th className={miniTh}>Date</th>
                <th className={miniTh}>Service</th>
                <th className={`${miniTh} text-right`}>Cost</th>
              </tr>
            </thead>
            <tbody>
              {form.maintHistory.map((m, i) => (
                <tr key={i} className="border-t border-[#f0f2f5]">
                  <td className={`${miniTd} font-mono text-[11.5px] whitespace-nowrap`}>{m.date}</td>
                  <td className={miniTd}>
                    <div className="font-semibold text-[#344054]">{m.type}</div>
                    <div className="text-[11px] text-[#98a2b3]">{m.notes}</div>
                  </td>
                  <td className={`${miniTd} font-mono text-right whitespace-nowrap`}>{m.cost}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-[11px] border border-dashed border-[#e0e4e9] p-6 text-center text-[12.5px] text-[#98a2b3]">
          No maintenance history yet.
        </div>
      )}
    </>
  )
}

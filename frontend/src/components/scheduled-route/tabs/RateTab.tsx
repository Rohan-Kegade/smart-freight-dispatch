import { Wand2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { getClientRate } from "@/services/clientService"
import type { Client } from "@/types/client"
import type { ScheduledRouteForm } from "@/types/scheduled-route"
import type { Vehicle } from "@/types/vehicle"

interface RateTabProps {
  form: ScheduledRouteForm
  setFormField: <K extends keyof ScheduledRouteForm>(key: K, value: ScheduledRouteForm[K]) => void
  client: Client | undefined
  defaultVehicle: Vehicle | undefined
  onToast: (message: string) => void
}

const inputClass = "w-full rounded-[9px] border border-[var(--border-default)] bg-[var(--surface-card)] px-[11px] py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none"

export function RateTab({ form, setFormField, client, defaultVehicle, onToast }: RateTabProps) {
  const canPull = !!client && client.clientType === "contracted" && !!defaultVehicle

  const pullFromContract = () => {
    if (!client || !defaultVehicle) return
    const rate = getClientRate(client.id, defaultVehicle.type)
    if (rate === null) {
      onToast(`⚠ No rate card entry for ${defaultVehicle.type} on ${client.companyName}'s contract`)
      return
    }
    setFormField("rate", String(rate))
    setFormField("rateIsOverride", false)
    onToast(`✓ Rate pulled from ${client.companyName}'s contract`)
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div className="rounded-[11px] border border-[var(--border-subtle)] bg-[var(--surface-sidebar)] px-3.5 py-3">
        <div className="mb-2 text-[13px] font-bold text-[var(--text-heading)]">Contracted rate card</div>
        <div className="mb-2.5 text-[12.5px] text-[var(--text-subtle)]">
          {canPull
            ? `Pull the rate for ${defaultVehicle!.type} from ${client!.companyName}'s contract.`
            : "Select a contracted client and a default vehicle to pull a rate automatically."}
        </div>
        <button
          onClick={pullFromContract}
          disabled={!canPull}
          className="inline-flex items-center gap-1.5 rounded-[9px] border border-[var(--status-blue-dot)] bg-[var(--status-blue-bg)] px-3 py-2 text-[12.5px] font-bold text-[var(--status-blue-fg)] disabled:pointer-events-none disabled:opacity-40"
        >
          <Wand2 className="size-[15px]" strokeWidth={2} />
          Pull rate from contract
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3.5 min-[500px]:grid-cols-2">
        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">Rate Basis</label>
          <select value={form.rateBasis} onChange={(e) => setFormField("rateBasis", e.target.value as ScheduledRouteForm["rateBasis"])} className={cn(inputClass, "appearance-none")}>
            <option value="perTrip">Per Trip (flat)</option>
            <option value="perKm">Per Km</option>
          </select>
        </div>
        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">Rate (₹)</label>
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm font-bold text-[var(--text-subtle)]">₹</span>
            <input
              type="number"
              value={form.rate}
              onChange={(e) => {
                setFormField("rate", e.target.value)
                setFormField("rateIsOverride", true)
              }}
              placeholder="0"
              className={cn(inputClass, "pl-8")}
            />
          </div>
        </div>
      </div>

      {form.rateIsOverride && form.rate && (
        <div className="rounded-[9px] bg-[var(--status-amber-bg)] px-3 py-2 text-xs font-semibold text-[var(--status-amber-fg)]">
          This rate is a manual override — it won't update automatically if the client's contract changes.
        </div>
      )}
    </div>
  )
}

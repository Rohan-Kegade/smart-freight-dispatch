import { Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { cargoCategoryOptions } from "@/lib/scheduled-route-utils"
import type { ScheduledRouteFormErrors } from "@/lib/scheduled-route-utils"
import type { Client } from "@/types/client"
import type { CargoCategory } from "@/types/request"
import type { ScheduledRouteForm } from "@/types/scheduled-route"

interface RouteInfoTabProps {
  form: ScheduledRouteForm
  errors: ScheduledRouteFormErrors
  setFormField: <K extends keyof ScheduledRouteForm>(key: K, value: ScheduledRouteForm[K]) => void
  toggleCategory: (tag: CargoCategory) => void
  clients: Client[]
  onOpenClient?: (clientId: string) => void
}

const inputClass = (hasError = false) =>
  cn("w-full rounded-[9px] border px-[11px] py-2.5 text-[13.5px] text-[#14171c] outline-none", hasError ? "border-[#e6a3a3] bg-[#fffafa]" : "border-[#d5dae1] bg-white")

export function RouteInfoTab({ form, errors, setFormField, toggleCategory, clients, onOpenClient }: RouteInfoTabProps) {
  const selectedClient = clients.find((c) => c.id === form.clientId)

  return (
    <div className="grid grid-cols-1 gap-3.5 min-[500px]:grid-cols-2">
      <div className="col-span-full">
        <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Route Name *</label>
        <input
          value={form.routeName}
          onChange={(e) => setFormField("routeName", e.target.value)}
          placeholder="e.g. Andheri–Pune Daily Run"
          className={inputClass(!!errors.routeName)}
        />
        {errors.routeName && <div className="mt-1 text-[11px] font-semibold text-[#c0261c]">{errors.routeName}</div>}
      </div>

      <div className="col-span-full">
        <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Client *</label>
        <select value={form.clientId} onChange={(e) => setFormField("clientId", e.target.value)} className={cn(inputClass(!!errors.clientId), "appearance-none")}>
          <option value="">Select a client…</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.companyName} {c.clientType === "contracted" ? "· Contracted" : "· Ad-hoc"}
            </option>
          ))}
        </select>
        {errors.clientId && <div className="mt-1 text-[11px] font-semibold text-[#c0261c]">{errors.clientId}</div>}
        {selectedClient && onOpenClient && (
          <button onClick={() => onOpenClient(selectedClient.id)} className="mt-1.5 text-[11.5px] font-bold text-[#2563eb]">
            View {selectedClient.companyName} in Client Master →
          </button>
        )}
      </div>

      <div>
        <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Status</label>
        <select value={form.status} onChange={(e) => setFormField("status", e.target.value as ScheduledRouteForm["status"])} className={cn(inputClass(false), "appearance-none")}>
          <option value="active">Active</option>
          <option value="paused">Paused</option>
          <option value="ended">Ended</option>
        </select>
      </div>

      <div>
        <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Origin *</label>
        <input value={form.originAddress} onChange={(e) => setFormField("originAddress", e.target.value)} placeholder="Pickup address / hub" className={inputClass(!!errors.originAddress)} />
        {errors.originAddress && <div className="mt-1 text-[11px] font-semibold text-[#c0261c]">{errors.originAddress}</div>}
      </div>

      <div>
        <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Destination *</label>
        <input value={form.destAddress} onChange={(e) => setFormField("destAddress", e.target.value)} placeholder="Drop address / hub" className={inputClass(!!errors.destAddress)} />
        {errors.destAddress && <div className="mt-1 text-[11px] font-semibold text-[#c0261c]">{errors.destAddress}</div>}
      </div>

      <div>
        <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Cargo Type</label>
        <input value={form.cargoType} onChange={(e) => setFormField("cargoType", e.target.value)} placeholder="e.g. Packaged FMCG goods" className={inputClass(false)} />
      </div>

      <div>
        <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Weight (tons)</label>
        <input type="number" value={form.weight} onChange={(e) => setFormField("weight", e.target.value)} placeholder="0" className={inputClass(false)} />
      </div>

      <div>
        <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Volume (cbm)</label>
        <input type="number" value={form.volume} onChange={(e) => setFormField("volume", e.target.value)} placeholder="0" className={inputClass(false)} />
      </div>

      <div className="col-span-full">
        <label className="mb-2 block text-xs font-semibold text-[#475467]">Cargo Category</label>
        <div className="flex flex-wrap gap-[7px]">
          {cargoCategoryOptions.map((tag) => {
            const active = form.categories.includes(tag)
            return (
              <button
                key={tag}
                onClick={() => toggleCategory(tag)}
                className={cn(
                  "inline-flex items-center gap-[5px] rounded-full border px-[11px] py-[7px] text-[12.5px] font-semibold",
                  active ? "border-[#2563eb] bg-[#e6effd] text-[#1d4ed8]" : "border-[#d5dae1] bg-white text-[#475467]"
                )}
              >
                {active && <Check className="size-[13px]" strokeWidth={3} />}
                {tag}
              </button>
            )
          })}
        </div>
      </div>

      <div className="col-span-full">
        <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Special Handling Notes</label>
        <textarea
          value={form.specialHandlingNotes}
          onChange={(e) => setFormField("specialHandlingNotes", e.target.value)}
          placeholder="e.g. keep upright, temperature-sensitive, requires tail lift…"
          rows={3}
          className={cn(inputClass(false), "resize-vertical")}
        />
      </div>
    </div>
  )
}

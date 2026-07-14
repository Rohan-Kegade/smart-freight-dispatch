import { Check } from "lucide-react"
import { useTranslation } from "react-i18next"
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
  cn("w-full rounded-[9px] border px-[11px] py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none", hasError ? "border-[var(--status-red-dot)] bg-[var(--status-red-bg)]" : "border-[var(--border-default)] bg-[var(--surface-card)]")

export function RouteInfoTab({ form, errors, setFormField, toggleCategory, clients, onOpenClient }: RouteInfoTabProps) {
  const { t } = useTranslation("contracts")
  const { t: tc } = useTranslation("common")
  const selectedClient = clients.find((c) => c.id === form.clientId)

  return (
    <div className="grid grid-cols-1 gap-3.5 min-[500px]:grid-cols-2">
      <div className="col-span-full">
        <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Route Name *")}</label>
        <input
          value={form.routeName}
          onChange={(e) => setFormField("routeName", e.target.value)}
          placeholder={t("e.g. Andheri–Pune Daily Run")}
          className={inputClass(!!errors.routeName)}
        />
        {errors.routeName && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{t(errors.routeName)}</div>}
      </div>

      <div className="col-span-full">
        <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Client *")}</label>
        <select value={form.clientId} onChange={(e) => setFormField("clientId", e.target.value)} className={cn(inputClass(!!errors.clientId), "appearance-none")}>
          <option value="">{t("Select a client…")}</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.companyName} {c.clientType === "contracted" ? t("· Contracted") : t("· Ad-hoc")}
            </option>
          ))}
        </select>
        {errors.clientId && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{t(errors.clientId)}</div>}
        {selectedClient && onOpenClient && (
          <button onClick={() => onOpenClient(selectedClient.id)} className="mt-1.5 text-[11.5px] font-bold text-[var(--status-blue-dot)]">
            {t("View {{clientName}} in Client Master →", { clientName: selectedClient.companyName })}
          </button>
        )}
      </div>

      <div>
        <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{tc("status")}</label>
        <select value={form.status} onChange={(e) => setFormField("status", e.target.value as ScheduledRouteForm["status"])} className={cn(inputClass(false), "appearance-none")}>
          <option value="active">{t("Active")}</option>
          <option value="paused">{t("Paused")}</option>
          <option value="ended">{t("Ended")}</option>
        </select>
      </div>

      <div>
        <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Origin *")}</label>
        <input value={form.originAddress} onChange={(e) => setFormField("originAddress", e.target.value)} placeholder={t("Pickup address / hub")} className={inputClass(!!errors.originAddress)} />
        {errors.originAddress && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{t(errors.originAddress)}</div>}
      </div>

      <div>
        <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Destination *")}</label>
        <input value={form.destAddress} onChange={(e) => setFormField("destAddress", e.target.value)} placeholder={t("Drop address / hub")} className={inputClass(!!errors.destAddress)} />
        {errors.destAddress && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{t(errors.destAddress)}</div>}
      </div>

      <div>
        <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Cargo Type *")}</label>
        <input value={form.cargoType} onChange={(e) => setFormField("cargoType", e.target.value)} placeholder={t("e.g. Packaged FMCG goods")} className={inputClass(!!errors.cargoType)} />
        {errors.cargoType && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{t(errors.cargoType)}</div>}
      </div>

      <div>
        <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Weight (tons) *")}</label>
        <input type="number" value={form.weight} onChange={(e) => setFormField("weight", e.target.value)} placeholder="0" className={inputClass(!!errors.weight)} />
        {errors.weight && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{t(errors.weight)}</div>}
      </div>

      <div>
        <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Volume (cbm)")}</label>
        <input type="number" value={form.volume} onChange={(e) => setFormField("volume", e.target.value)} placeholder="0" className={inputClass(false)} />
      </div>

      <div className="col-span-full">
        <label className="mb-2 block text-xs font-semibold text-[var(--text-body)]">{t("Cargo Category")}</label>
        <div className="flex flex-wrap gap-[7px]">
          {cargoCategoryOptions.map((tag) => {
            const active = form.categories.includes(tag)
            return (
              <button
                key={tag}
                onClick={() => toggleCategory(tag)}
                className={cn(
                  "inline-flex items-center gap-[5px] rounded-full border px-[11px] py-[7px] text-[12.5px] font-semibold",
                  active ? "border-[var(--status-blue-dot)] bg-[var(--status-blue-bg)] text-[var(--status-blue-fg)]" : "border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-body)]"
                )}
              >
                {active && <Check className="size-[13px]" strokeWidth={3} />}
                {t(tag)}
              </button>
            )
          })}
        </div>
      </div>

      <div className="col-span-full">
        <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Special Handling Notes")}</label>
        <textarea
          value={form.specialHandlingNotes}
          onChange={(e) => setFormField("specialHandlingNotes", e.target.value)}
          placeholder={t("e.g. keep upright, temperature-sensitive, requires tail lift…")}
          rows={3}
          className={cn(inputClass(false), "resize-vertical")}
        />
      </div>
    </div>
  )
}

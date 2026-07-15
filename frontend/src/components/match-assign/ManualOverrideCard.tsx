import { ChevronDown, Search } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { overrideReasonOptions } from "@/lib/mock-data/match-assign"
import type { OverrideForm } from "@/types/match-assign"

export interface OverrideOption {
  id: string
  label: string
}

interface ManualOverrideCardProps {
  open: boolean
  onToggle: () => void
  ov: OverrideForm
  onOvField: <K extends keyof OverrideForm>(key: K, value: OverrideForm[K]) => void
  onConfirm: () => void
  vehicleOptions: OverrideOption[]
  driverOptions: OverrideOption[]
}

const selectClass = "w-full cursor-pointer appearance-none rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] py-2.5 pr-8 pl-3 text-[13px] text-[var(--text-body)]"

export function ManualOverrideCard({ open, onToggle, ov, onOvField, onConfirm, vehicleOptions, driverOptions }: ManualOverrideCardProps) {
  const { t } = useTranslation("matchAssign")
  return (
    <div className="rounded-[14px] border border-dashed border-[var(--border-default)] bg-[var(--surface-card)]">
      <button onClick={onToggle} className="flex w-full items-center justify-between gap-3 border-none bg-transparent px-[18px] py-3.5 text-left">
        <div className="flex items-center gap-[9px]">
          <Search className="size-4 text-[var(--text-muted)]" strokeWidth={1.9} />
          <span className="text-[13.5px] font-bold text-[var(--text-body)]">{t("Don't see the right fit? Search manually")}</span>
        </div>
        <ChevronDown className={cn("size-4 flex-shrink-0 text-[var(--text-subtle)] transition-transform", open && "rotate-180")} strokeWidth={2.2} />
      </button>

      {open && (
        <div className="animate-in fade-in slide-in-from-top-1 border-t border-[var(--border-subtle)] px-[18px] pt-1 pb-[18px] duration-150">
          <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-body)]">{t("Vehicle type")}</label>
              <div className="relative">
                <select value={ov.type} onChange={(e) => onOvField("type", e.target.value)} className={selectClass}>
                  <option value="">{t("Any type")}</option>
                  <option value="mini">{t("Mini Truck")}</option>
                  <option value="flatbed">{t("Flatbed")}</option>
                  <option value="reefer">{t("Refrigerated")}</option>
                  <option value="container">{t("Container Trailer")}</option>
                  <option value="van">{t("Van")}</option>
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-[11px] size-3.5 -translate-y-1/2 text-[var(--text-subtle)]" strokeWidth={2.2} />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-body)]">{t("Specific vehicle")}</label>
              <div className="relative">
                <select value={ov.vehicle} onChange={(e) => onOvField("vehicle", e.target.value)} className={selectClass}>
                  <option value="">{t("Select a vehicle…")}</option>
                  {vehicleOptions.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-[11px] size-3.5 -translate-y-1/2 text-[var(--text-subtle)]" strokeWidth={2.2} />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-body)]">{t("Specific driver")}</label>
              <div className="relative">
                <select value={ov.driver} onChange={(e) => onOvField("driver", e.target.value)} className={selectClass}>
                  <option value="">{t("Select a driver…")}</option>
                  {driverOptions.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-[11px] size-3.5 -translate-y-1/2 text-[var(--text-subtle)]" strokeWidth={2.2} />
              </div>
            </div>
          </div>

          <div className="mt-3.5 rounded-[10px] border border-[var(--border-subtle)] bg-[var(--surface-page)] p-3.5">
            <label className="mb-1.5 block text-xs font-semibold text-[var(--text-body)]">
              {t("Reason for manual override")} <span className="text-[var(--status-red-dot)]">*</span>{" "}
              <span className="text-[11px] font-medium text-[var(--text-subtle)]">{t("logged for matching accuracy analysis")}</span>
            </label>
            <div className="flex flex-wrap gap-2">
              <div className="relative min-w-[200px] flex-1">
                <select value={ov.reason} onChange={(e) => onOvField("reason", e.target.value)} className={selectClass}>
                  <option value="">{t("Select a reason…")}</option>
                  {overrideReasonOptions.map((o) => (
                    <option key={o} value={o}>
                      {t(o)}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-[11px] size-3.5 -translate-y-1/2 text-[var(--text-subtle)]" strokeWidth={2.2} />
              </div>
              <button onClick={onConfirm} className="rounded-[10px] border-none bg-[var(--pill-dark-bg)] px-4 py-2.5 text-[13px] font-bold whitespace-nowrap text-white">
                {t("Confirm manual assignment")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

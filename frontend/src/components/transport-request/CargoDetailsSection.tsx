import { Check } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { FieldLabel } from "@/components/transport-request/FieldLabel"
import { cargoCategoryColor, cargoCategoryList, fieldStateClass } from "@/lib/transport-request-utils"
import type { UseTransportRequest } from "@/hooks/useTransportRequest"

interface CargoDetailsSectionProps {
  tr: UseTransportRequest
}

const unitBtn = (active: boolean) =>
  cn(
    "rounded-md px-[11px] py-1.5 text-xs font-bold",
    active ? "bg-[var(--surface-card)] text-[var(--text-heading)] shadow-[0_1px_2px_rgba(16,24,40,.12)]" : "bg-transparent text-[var(--text-subtle)]"
  )

export function CargoDetailsSection({ tr }: CargoDetailsSectionProps) {
  const { form, ai, verify, errors, attempted } = tr
  const { t } = useTranslation("requests")

  return (
    <div className="animate-in fade-in slide-in-from-bottom-1 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 shadow-[0_1px_2px_rgba(16,24,40,.04)] duration-200">
      <div className="mb-1.5 flex items-center gap-[11px]">
        <span className="flex size-[26px] flex-shrink-0 items-center justify-center rounded-lg bg-[var(--border-subtle)] text-[12.5px] font-extrabold text-[var(--text-body)]">B</span>
        <div>
          <div className="text-[15px] font-extrabold tracking-tight">{t("Cargo Details")}</div>
          <div className="mt-px text-xs text-[var(--text-subtle)]">{t("Drives vehicle compatibility matching")}</div>
        </div>
      </div>

      <div className="mt-1 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div className="col-span-full">
          <FieldLabel label={t("Cargo description")} required aiFilled={!!ai.cargoDesc} />
          <input
            value={form.cargoDesc}
            onChange={(e) => tr.setField("cargoDesc", e.target.value)}
            placeholder={t("e.g. 20 pallets of packaged FMCG goods")}
            className={cn(
              "w-full rounded-[10px] border px-3 py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none",
              fieldStateClass(attempted && errors.cargoDesc ? "error" : ai.cargoDesc ? "ai" : "normal")
            )}
          />
          {attempted && errors.cargoDesc && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{t(errors.cargoDesc)}</div>}
        </div>

        <div className="col-span-full">
          <FieldLabel label={t("Cargo category")} aiFilled={!!ai.categories} />
          <div className="flex flex-wrap gap-[7px]">
            {cargoCategoryList.map((tag) => {
              const active = form.categories.includes(tag)
              const cc = cargoCategoryColor(tag)
              return (
                <button
                  key={tag}
                  onClick={() => tr.toggleCategory(tag)}
                  className="inline-flex items-center gap-[5px] rounded-full border px-3 py-[7px] text-[12.5px] font-bold"
                  style={{
                    borderColor: active ? cc.color : "var(--border-default)",
                    background: active ? cc.bg : "var(--surface-card)",
                    color: active ? cc.color : "var(--text-muted)",
                  }}
                >
                  {active && <Check className="size-3" strokeWidth={3} />}
                  {t(tag)}
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <FieldLabel label={t("Weight")} required aiFilled={!!ai.weight} />
          <div className="flex gap-2">
            <input
              type="number"
              value={form.weight}
              onChange={(e) => tr.setField("weight", e.target.value)}
              placeholder="0"
              className={cn(
                "w-full rounded-[10px] border px-3 py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none",
                fieldStateClass(attempted && errors.weight ? "error" : ai.weight ? "ai" : "normal")
              )}
            />
            <div className="flex flex-shrink-0 gap-0.5 rounded-[9px] bg-[var(--border-subtle)] p-[3px]">
              <button onClick={() => tr.setWeightUnit("kg")} className={unitBtn(form.weightUnit === "kg")}>
                {t("kg")}
              </button>
              <button onClick={() => tr.setWeightUnit("tons")} className={unitBtn(form.weightUnit === "tons")}>
                {t("tons")}
              </button>
            </div>
          </div>
          {attempted && errors.weight && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{t(errors.weight)}</div>}
        </div>

        <div>
          <FieldLabel label={t("Volume")} optional needsVerify={!!verify.volume} />
          <div className="flex gap-2">
            <input
              type="number"
              value={form.volume}
              onChange={(e) => tr.setField("volume", e.target.value)}
              placeholder="0"
              className={cn("w-full rounded-[10px] border px-3 py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none", fieldStateClass(verify.volume ? "verify" : "normal"))}
            />
            <div className="flex flex-shrink-0 gap-0.5 rounded-[9px] bg-[var(--border-subtle)] p-[3px]">
              <button onClick={() => tr.setVolumeUnit("cbm")} className={unitBtn(form.volumeUnit === "cbm")}>
                {t("m³")}
              </button>
              <button onClick={() => tr.setVolumeUnit("ft")} className={unitBtn(form.volumeUnit === "ft")}>
                {t("ft³")}
              </button>
            </div>
          </div>
        </div>

        <div className="col-span-full">
          <FieldLabel label={t("Special handling notes")} optional />
          <textarea
            value={form.specialNotes}
            onChange={(e) => tr.setField("specialNotes", e.target.value)}
            placeholder={t("e.g. keep upright, temperature-sensitive, requires tail lift…")}
            className="min-h-16 w-full rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] px-3 py-2.5 text-[13.5px] leading-normal text-[var(--text-heading)] outline-none"
          />
        </div>
      </div>
    </div>
  )
}

import { MapPin } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { FieldLabel } from "@/components/transport-request/FieldLabel"
import { fieldStateClass, priorityMeta } from "@/lib/transport-request-utils"
import type { UseTransportRequest } from "@/hooks/useTransportRequest"
import type { Priority } from "@/types/transport-request"

interface RouteTimingSectionProps {
  tr: UseTransportRequest
}

const priorities: Priority[] = ["standard", "urgent", "critical"]

export function RouteTimingSection({ tr }: RouteTimingSectionProps) {
  const { form, ai, verify, errors, attempted } = tr
  const { t } = useTranslation("requests")
  const delFixed = form.deliveryMode === "fixed"

  return (
    <div className="animate-in fade-in slide-in-from-bottom-1 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-5 shadow-[0_1px_2px_rgba(16,24,40,.04)] duration-200">
      <div className="mb-1.5 flex items-center gap-[11px]">
        <span className="flex size-[26px] flex-shrink-0 items-center justify-center rounded-lg bg-[var(--border-subtle)] text-[12.5px] font-extrabold text-[var(--text-body)]">C</span>
        <div>
          <div className="text-[15px] font-extrabold tracking-tight">{t("Route & Timing")}</div>
          <div className="mt-px text-xs text-[var(--text-subtle)]">{t("Pickup, drop and schedule")}</div>
        </div>
      </div>

      <div className="mt-1 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <div>
          <FieldLabel label={t("Pickup location")} required aiFilled={!!ai.pickup} needsVerify={!!verify.pickup} />
          <div className="relative">
            <MapPin className="pointer-events-none absolute top-1/2 left-[11px] size-[15px] -translate-y-1/2 text-[var(--status-green-dot)]" strokeWidth={2} />
            <input
              value={form.pickup}
              onChange={(e) => tr.setField("pickup", e.target.value)}
              placeholder={t("Address or hub…")}
              className={cn(
                "w-full rounded-[10px] border py-2.5 pr-3 pl-9 text-[13.5px] text-[var(--text-heading)] outline-none",
                fieldStateClass(attempted && errors.pickup ? "error" : verify.pickup ? "verify" : ai.pickup ? "ai" : "normal")
              )}
            />
          </div>
          {attempted && errors.pickup && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{t(errors.pickup)}</div>}
        </div>

        <div>
          <FieldLabel label={t("Drop location")} required aiFilled={!!ai.drop} needsVerify={!!verify.drop} />
          <div className="relative">
            <MapPin className="pointer-events-none absolute top-1/2 left-[11px] size-[15px] -translate-y-1/2 text-[var(--status-red-dot)]" strokeWidth={2} />
            <input
              value={form.drop}
              onChange={(e) => tr.setField("drop", e.target.value)}
              placeholder={t("Address or hub…")}
              className={cn(
                "w-full rounded-[10px] border py-2.5 pr-3 pl-9 text-[13.5px] text-[var(--text-heading)] outline-none",
                fieldStateClass(attempted && errors.drop ? "error" : verify.drop ? "verify" : ai.drop ? "ai" : "normal")
              )}
            />
          </div>
          {attempted && errors.drop && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{t(errors.drop)}</div>}
        </div>

        <div>
          <FieldLabel label={t("Requested pickup date & time")} required aiFilled={!!ai.pickupDT} needsVerify={!!verify.pickupDT} />
          <input
            type="datetime-local"
            value={form.pickupDT}
            onChange={(e) => tr.setField("pickupDT", e.target.value)}
            className={cn(
              "w-full rounded-[10px] border px-3 py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none",
              fieldStateClass(attempted && errors.pickupDT ? "error" : verify.pickupDT ? "verify" : ai.pickupDT ? "ai" : "normal")
            )}
          />
          {attempted && errors.pickupDT && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{t(errors.pickupDT)}</div>}
        </div>

        <div>
          <FieldLabel label={delFixed ? t("Delivery date & time") : t("Delivery window")} needsVerify={!!verify.deliveryDT} />
          <div className="flex items-center gap-2">
            <div className="flex flex-shrink-0 gap-0.5 rounded-[9px] bg-[var(--border-subtle)] p-[3px]">
              <button
                onClick={() => tr.setDeliveryMode("fixed")}
                className={cn("rounded-md px-[11px] py-1.5 text-xs font-bold", delFixed ? "bg-[var(--surface-card)] text-[var(--text-heading)] shadow-[0_1px_2px_rgba(16,24,40,.12)]" : "bg-transparent text-[var(--text-subtle)]")}
              >
                {t("Fixed")}
              </button>
              <button
                onClick={() => tr.setDeliveryMode("flexible")}
                className={cn("rounded-md px-[11px] py-1.5 text-xs font-bold", !delFixed ? "bg-[var(--surface-card)] text-[var(--text-heading)] shadow-[0_1px_2px_rgba(16,24,40,.12)]" : "bg-transparent text-[var(--text-subtle)]")}
              >
                {t("Window")}
              </button>
            </div>
            {delFixed ? (
              <input
                type="datetime-local"
                value={form.deliveryDT}
                onChange={(e) => tr.setField("deliveryDT", e.target.value)}
                className={cn("w-full rounded-[10px] border px-3 py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none", fieldStateClass(verify.deliveryDT ? "verify" : "normal"))}
              />
            ) : (
              <input
                value={form.deliveryWindow}
                onChange={(e) => tr.setField("deliveryWindow", e.target.value)}
                placeholder={t("e.g. Tue 8 Jul, before noon")}
                className={cn("w-full rounded-[10px] border px-3 py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none", fieldStateClass(verify.deliveryDT ? "verify" : "normal"))}
              />
            )}
          </div>
        </div>

        <div className="col-span-full">
          <FieldLabel label={t("Priority level")} />
          <div className="flex flex-wrap gap-2">
            {priorities.map((p) => {
              const on = form.priority === p
              const m = priorityMeta[p]
              return (
                <button
                  key={p}
                  onClick={() => tr.setPriority(p)}
                  className="inline-flex min-w-[100px] flex-1 items-center justify-center gap-[7px] rounded-[10px] border-[1.5px] px-3.5 py-2.5 text-[13px] font-bold"
                  style={{ borderColor: on ? m.dot : "var(--border-subtle)", background: on ? m.bg : "var(--surface-card)", color: on ? m.color : "var(--text-muted)" }}
                >
                  <span className="size-2 flex-shrink-0 rounded-full" style={{ background: m.dot }} />
                  {t(m.label)}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

import { ArrowLeft, ArrowRight, Repeat, Trash2 } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { ageText, cargoCategoryColor, requestPriorityMeta, requestStatusMeta, statusDotFor, statusLabelFor } from "@/lib/request-utils"
import { cargoCategoryColor as cargoTagColor } from "@/lib/transport-request-utils"
import { vehicleTypeLabels } from "@/lib/client-utils"
import type { ApiRequestDetail } from "@/services/requestService"
import type { TransportRequest } from "@/types/request"
import type { VehicleType } from "@/types/vehicle"

interface RequestDetailProps {
  request: TransportRequest
  detail: ApiRequestDetail | null
  detailLoading: boolean
  onClose: () => void
  onFindMatch: (id: string) => void
  onEdit: (id: string) => void
  onDuplicate: (id: string) => void
  onCancel: (id: string) => void
  onDelete: (id: string) => void
}

function formatDT(iso: string | null): string {
  if (!iso) return "—"
  return new Date(iso).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
}

export function RequestDetail({ request: r, detail, detailLoading, onClose, onFindMatch, onEdit, onDuplicate, onCancel, onDelete }: RequestDetailProps) {
  const { t } = useTranslation("requests")
  const { t: tc } = useTranslation("common")
  const cc = cargoCategoryColor(r.category)
  const pm = requestPriorityMeta[r.priority]
  const age = ageText(r.ageMin)
  const cancelled = r.status === "cancelled"
  const editable = r.status === "draft" || r.status === "pending"

  const facts: [string, string][] = [
    [t("Client"), r.client],
    [t("Pickup"), r.pickup],
    [t("Rate"), r.rate],
    [t("Vehicle / Driver"), r.vehicle ? `${r.vehicle} · ${r.driver}` : "—"],
  ]

  const detailFacts: [string, string][] = detail
    ? [
        [t("Contact person"), detail.contactPerson || "—"],
        [tc("phone"), detail.phone || "—"],
        [t("Cargo description"), detail.cargoDesc || "—"],
        [t("Weight"), `${detail.weight} ${detail.weightUnit}`],
        [t("Volume"), detail.volume != null ? `${detail.volume} ${detail.volumeUnit}` : "—"],
        [t("Special handling notes"), detail.specialNotes || "—"],
        [t("Delivery"), detail.deliveryMode === "fixed" ? formatDT(detail.deliveryDT) : detail.deliveryWindow || "—"],
        [t("Budget"), detail.budget != null ? `₹${detail.budget.toLocaleString("en-IN")}` : "—"],
        [t("Preferred vehicle type"), detail.prefVehicleType ? t(vehicleTypeLabels[detail.prefVehicleType as VehicleType]) : "—"],
        [t("Preferred / excluded driver"), detail.prefDriverName || "—"],
        [t("Recurring"), detail.recurring ? `${tc("yes")} · ${detail.frequency ?? "—"}` : tc("no")],
        [t("Created"), formatDT(detail.createdAt)],
        [t("Last Updated"), formatDT(detail.updatedAt)],
      ]
    : []

  return (
    <div className="flex flex-col rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)]">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-[22px] py-[18px]">
        <div className="flex min-w-0 items-center gap-3">
          <button
            onClick={onClose}
            className="flex size-[34px] flex-shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-body)] hover:bg-[var(--surface-page)]"
          >
            <ArrowLeft className="size-[17px]" strokeWidth={2} />
          </button>
          <div className="min-w-0">
            <div className="text-[11px] font-bold tracking-[.06em] text-[var(--text-subtle)] uppercase">{t("Request Detail")}</div>
            <div className="mt-[5px] flex items-center gap-2.5">
              <h2 className="m-0 font-mono text-lg font-extrabold tracking-tight">{r.id}</h2>
              {r.recurring && (
                <span title={t("Recurring route")} className="inline-flex flex-shrink-0 text-[var(--status-violet-fg)]">
                  <Repeat className="size-[13px]" strokeWidth={2.6} />
                </span>
              )}
              <span
                className={cn(
                  "inline-flex items-center gap-[5px] rounded-full px-[9px] py-[3px] text-[11.5px] font-bold whitespace-nowrap",
                  cancelled && "line-through"
                )}
                style={{ background: requestStatusMeta[r.status].bg, color: requestStatusMeta[r.status].color }}
              >
                <span className="size-1.5 flex-shrink-0 rounded-full" style={{ background: statusDotFor(r) }} />
                {t(statusLabelFor(r))}
              </span>
            </div>
          </div>
        </div>
        <div className="flex flex-shrink-0 flex-wrap gap-[9px]">
          {r.status === "pending" && (
            <button
              onClick={() => onFindMatch(r.id)}
              className="rounded-[10px] border-none bg-[var(--status-blue-dot)] px-4 py-2.5 text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110"
            >
              {t("Find match")}
            </button>
          )}
          {editable && (
            <button
              onClick={() => onEdit(r.id)}
              className="rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-2.5 text-[13.5px] font-semibold text-[var(--text-body)] hover:bg-[var(--surface-page)]"
            >
              {t("Edit request")}
            </button>
          )}
          <button
            onClick={() => onDuplicate(r.id)}
            className="rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-2.5 text-[13.5px] font-semibold text-[var(--text-body)] hover:bg-[var(--surface-page)]"
          >
            {t("Duplicate")}
          </button>
          {editable && (
            <button
              onClick={() => onCancel(r.id)}
              className="rounded-[10px] border border-[var(--status-red-bg)] bg-[var(--surface-card)] px-4 py-2.5 text-[13.5px] font-semibold text-[var(--status-red-fg)] hover:bg-[var(--status-red-bg)]"
            >
              {t("Cancel request")}
            </button>
          )}
          <button
            onClick={() => onDelete(r.id)}
            disabled={!editable}
            title={editable ? undefined : t("Can't delete — only draft or pending requests can be deleted")}
            className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--status-red-bg)] bg-[var(--surface-card)] px-4 py-2.5 text-[13.5px] font-semibold text-[var(--status-red-fg)] hover:bg-[var(--status-red-bg)] disabled:pointer-events-none disabled:opacity-30"
          >
            <Trash2 className="size-[15px]" strokeWidth={2} />
            {tc("delete")}
          </button>
        </div>
      </div>

      <div className="px-[22px] py-5">
        <div className="mb-5 flex flex-wrap items-center gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-sidebar)] p-4">
          <span className="inline-block rounded-full px-2.5 py-1 text-[12px] font-bold whitespace-nowrap" style={{ background: cc.bg, color: cc.color }}>
            {t(r.category)}
          </span>
          <span className="inline-flex items-center gap-[5px] rounded-full px-[10px] py-1 text-[12px] font-bold whitespace-nowrap" style={{ background: pm.bg, color: pm.color }}>
            <span className="size-1.5 flex-shrink-0 rounded-full" style={{ background: pm.dot }} />
            {t(pm.label)}
          </span>
          <span className="inline-flex items-center gap-[7px] text-[14px] font-semibold text-[var(--text-heading)]">
            {r.origin}
            <ArrowRight className="size-[15px] text-[var(--status-grey-light-dot)]" strokeWidth={2.4} />
            {r.dest}
          </span>
          {age && (
            <span className="ml-auto text-xs font-semibold text-[var(--text-muted)]">{age}</span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-x-3.5 gap-y-[18px] sm:grid-cols-2">
          {facts.map(([label, value]) => (
            <div key={label}>
              <div className="text-[10px] font-bold tracking-[.05em] text-[var(--text-subtle)] uppercase">{label}</div>
              <div className="mt-0.5 text-[13.5px] font-semibold text-[var(--text-body)]">{value}</div>
            </div>
          ))}
        </div>

        {detailLoading && !detail ? (
          <div className="mt-6 border-t border-[var(--border-subtle)] pt-5 text-[13px] text-[var(--text-subtle)]">{t("Loading more details…")}</div>
        ) : detail ? (
          <div className="mt-6 border-t border-[var(--border-subtle)] pt-5">
            {detail.categories.length > 0 && (
              <div className="mb-[18px]">
                <div className="mb-1.5 text-[10px] font-bold tracking-[.05em] text-[var(--text-subtle)] uppercase">{t("Cargo category")}</div>
                <div className="flex flex-wrap gap-[7px]">
                  {detail.categories.map((tag) => {
                    const cct = cargoTagColor(tag)
                    return (
                      <span
                        key={tag}
                        className="inline-flex items-center rounded-full px-[11px] py-[5px] text-[12px] font-bold"
                        style={{ background: cct.bg, color: cct.color }}
                      >
                        {t(tag)}
                      </span>
                    )
                  })}
                </div>
              </div>
            )}
            <div className="grid grid-cols-1 gap-x-3.5 gap-y-[18px] sm:grid-cols-2">
              {detailFacts.map(([label, value]) => (
                <div key={label}>
                  <div className="text-[10px] font-bold tracking-[.05em] text-[var(--text-subtle)] uppercase">{label}</div>
                  <div className="mt-0.5 text-[13.5px] font-semibold break-words text-[var(--text-body)]">{value}</div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}

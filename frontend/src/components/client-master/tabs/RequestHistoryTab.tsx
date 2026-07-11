import { ArrowRight } from "lucide-react"
import { useTranslation } from "react-i18next"
import { requestStatusMeta, statusDotFor, statusLabelFor } from "@/lib/request-utils"
import type { TransportRequest } from "@/types/request"

interface RequestHistoryTabProps {
  requests: TransportRequest[]
}

const th = "px-3 py-[9px] text-left text-[10.5px] font-bold tracking-[.04em] text-[var(--text-subtle)] uppercase"
const td = "px-3 py-[10px] align-middle text-[12.5px]"

export function RequestHistoryTab({ requests }: RequestHistoryTabProps) {
  const { t } = useTranslation("clients")
  const { t: tCommon } = useTranslation("common")
  if (requests.length === 0) {
    return (
      <div className="rounded-[11px] border border-dashed border-[var(--border-subtle)] p-8 text-center">
        <div className="text-sm font-bold text-[var(--text-muted)]">{t("No requests yet")}</div>
        <div className="mt-1 text-[12.5px] text-[var(--text-subtle)]">{t("Requests placed by this client will show up here.")}</div>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-[11px] border border-[var(--border-subtle)]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse">
          <thead>
            <tr className="bg-[var(--surface-sidebar)]">
              <th className={th}>{t("Request")}</th>
              <th className={th}>{t("Pickup")}</th>
              <th className={th}>{t("Route")}</th>
              <th className={th}>{tCommon("status")}</th>
              <th className={`${th} text-right`}>{t("Amount")}</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((r) => {
              const meta = requestStatusMeta[r.status]
              return (
                <tr key={r.id} className="border-t border-[var(--border-subtle)]">
                  <td className={`${td} font-mono font-semibold whitespace-nowrap text-[var(--text-heading)]`}>{r.id}</td>
                  <td className={`${td} whitespace-nowrap text-[var(--text-body)]`}>{r.pickup}</td>
                  <td className={`${td} whitespace-nowrap text-[var(--text-body)]`}>
                    <span className="inline-flex items-center gap-1">
                      {r.origin}
                      <ArrowRight className="size-3 text-[var(--status-grey-light-dot)]" strokeWidth={2.4} />
                      {r.dest}
                    </span>
                  </td>
                  <td className={td}>
                    <span
                      className="inline-flex items-center gap-[5px] rounded-full px-[9px] py-[3px] text-[11px] font-bold whitespace-nowrap"
                      style={{ background: meta.bg, color: meta.color }}
                    >
                      <span className="size-1.5 flex-shrink-0 rounded-full" style={{ background: statusDotFor(r) }} />
                      {statusLabelFor(r)}
                    </span>
                  </td>
                  <td className={`${td} text-right font-mono font-semibold whitespace-nowrap text-[var(--text-body)]`}>{r.rate}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

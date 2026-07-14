import { Eye, Pencil, Power } from "lucide-react"
import { useTranslation } from "react-i18next"
import { TypeBadge } from "@/components/client-master/TypeBadge"
import { StatusBadge } from "@/components/client-master/StatusBadge"
import type { Client, ClientStats } from "@/types/client"

interface ClientTableProps {
  clients: Client[]
  statsById: Map<string, ClientStats>
  sel: Record<string, boolean>
  allSelected: boolean
  onToggleSelectAll: () => void
  onToggleSelect: (id: string) => void
  onRowClick: (c: Client) => void
  onViewClick: (c: Client) => void
  onToggleActive: (c: Client) => void
  isColumnVisible: (key: string) => boolean
}

const th = "px-3.5 py-[11px] text-left text-[11px] font-bold tracking-[.04em] whitespace-nowrap text-[var(--text-subtle)] uppercase"
const td = "px-3.5 py-[11px] align-middle"

export function ClientTable({
  clients,
  statsById,
  sel,
  allSelected,
  onToggleSelectAll,
  onToggleSelect,
  onRowClick,
  onViewClick,
  onToggleActive,
  isColumnVisible,
}: ClientTableProps) {
  const { t } = useTranslation("clients")
  const { t: tCommon } = useTranslation("common")
  if (clients.length === 0) {
    return (
      <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)] p-12 text-center text-[var(--text-subtle)]">
        <div className="text-sm font-bold text-[var(--text-muted)]">{t("No clients match your filters")}</div>
        <div className="mt-1 text-[12.5px]">{t("Try clearing search or filters.")}</div>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1080px] border-collapse">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-sidebar)]">
              <th className="w-5 py-[11px] pr-2 pl-4">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={onToggleSelectAll}
                  className="size-[15px] cursor-pointer accent-[#2563eb]"
                />
              </th>
              <th className={th}>{t("Company")}</th>
              {isColumnVisible("type") && <th className={th}>{t("Type")}</th>}
              {isColumnVisible("primaryContact") && <th className={th}>{t("Primary Contact")}</th>}
              {isColumnVisible("totalRequests") && <th className={th}>{t("Total Requests")}</th>}
              {isColumnVisible("lastRequest") && <th className={th}>{t("Last Request")}</th>}
              {isColumnVisible("status") && <th className={th}>{tCommon("status")}</th>}
              <th className={`${th} text-right`}>{tCommon("actions")}</th>
            </tr>
          </thead>
          <tbody>
            {clients.map((c) => {
              const stats = statsById.get(c.id)
              const selected = !!sel[c.id]
              return (
                <tr
                  key={c.id}
                  onClick={() => onViewClick(c)}
                  className="cursor-pointer border-b border-[var(--border-subtle)] hover:bg-[var(--surface-sidebar)]"
                  style={{ background: selected ? "var(--status-blue-bg)" : "var(--surface-card)" }}
                >
                  <td className={`${td} pr-2 pl-4`} onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => onToggleSelect(c.id)}
                      className="size-[15px] cursor-pointer accent-[#2563eb]"
                    />
                  </td>
                  <td className={td}>
                    <div className="text-[13px] font-semibold text-[var(--text-heading)]">{c.companyName}</div>
                    <div className="mt-px text-[11px] text-[var(--text-subtle)]">{c.gstin || t("No GSTIN on file")}</div>
                  </td>
                  {isColumnVisible("type") && (
                    <td className={td}>
                      <TypeBadge type={c.clientType} />
                    </td>
                  )}
                  {isColumnVisible("primaryContact") && (
                    <td className={td}>
                      <div className="text-[12.5px] font-semibold whitespace-nowrap text-[var(--text-body)]">{c.primaryContact.name}</div>
                      <div className="font-mono text-[11px] text-[var(--text-subtle)]">{c.primaryContact.phone}</div>
                    </td>
                  )}
                  {isColumnVisible("totalRequests") && (
                    <td className={td}>
                      <span className="font-mono text-[13px] font-semibold text-[var(--text-body)]">{stats?.totalRequestsCount ?? 0}</span>
                    </td>
                  )}
                  {isColumnVisible("lastRequest") && (
                    <td className={td}>
                      <span className="text-[12.5px] whitespace-nowrap text-[var(--text-body)]">{stats?.lastRequestDate ?? "—"}</span>
                    </td>
                  )}
                  {isColumnVisible("status") && (
                    <td className={td}>
                      <StatusBadge status={c.status} />
                    </td>
                  )}
                  <td className={`${td} text-right`} onClick={(e) => e.stopPropagation()}>
                    <div className="inline-flex gap-[3px]">
                      <button
                        onClick={() => onViewClick(c)}
                        title={tCommon("view")}
                        className="flex size-[30px] items-center justify-center rounded-lg border border-transparent text-[var(--text-subtle)] hover:bg-[var(--border-subtle)] hover:text-[var(--text-body)]"
                      >
                        <Eye className="size-4" strokeWidth={1.8} />
                      </button>
                      <button
                        onClick={() => onRowClick(c)}
                        title={tCommon("edit")}
                        className="flex size-[30px] items-center justify-center rounded-lg border border-transparent text-[var(--text-subtle)] hover:bg-[var(--border-subtle)] hover:text-[var(--text-body)]"
                      >
                        <Pencil className="size-4" strokeWidth={1.8} />
                      </button>
                      <button
                        onClick={() => onToggleActive(c)}
                        title={c.status === "inactive" ? t("Reactivate") : t("Deactivate")}
                        className={
                          c.status === "inactive"
                            ? "flex size-[30px] items-center justify-center rounded-lg border border-transparent text-[var(--text-subtle)] hover:bg-[var(--status-green-bg)] hover:text-[var(--status-green-fg)]"
                            : "flex size-[30px] items-center justify-center rounded-lg border border-transparent text-[var(--text-subtle)] hover:bg-[var(--status-red-bg)] hover:text-[var(--status-red-fg)]"
                        }
                      >
                        <Power className="size-4" strokeWidth={1.8} />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

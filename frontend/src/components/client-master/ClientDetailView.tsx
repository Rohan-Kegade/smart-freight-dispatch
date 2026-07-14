import { useState } from "react"
import { Pencil, Power, Trash2 } from "lucide-react"
import { useTranslation } from "react-i18next"
import { DetailScreen } from "@/components/shell/DetailScreen"
import { ViewField, ViewSection } from "@/components/shell/ViewField"
import { ConfirmDialog } from "@/components/shell/ConfirmDialog"
import { TypeBadge } from "@/components/client-master/TypeBadge"
import { StatusBadge } from "@/components/client-master/StatusBadge"
import { formatDate, formatInr, vehicleTypeLabels } from "@/lib/client-utils"
import type { Client, ClientStats } from "@/types/client"

interface ClientDetailViewProps {
  client: Client
  stats: ClientStats | undefined
  onBack: () => void
  onEdit: () => void
  onToggleActive: (c: Client) => void
  onDelete: (c: Client) => Promise<boolean>
}

export function ClientDetailView({ client, stats, onBack, onEdit, onToggleActive, onDelete }: ClientDetailViewProps) {
  const { t } = useTranslation("clients")
  const { t: tc } = useTranslation("common")
  const inactive = client.status === "inactive"
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  return (
    <>
      <DetailScreen
        eyebrow={t("Client Detail")}
        title={client.companyName}
        badge={<StatusBadge status={client.status} />}
        onBack={onBack}
        actions={
          <>
            <button
              onClick={onEdit}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-2.5 text-[13.5px] font-semibold text-[var(--text-body)] hover:bg-[var(--surface-page)]"
            >
              <Pencil className="size-[14px]" strokeWidth={2} />
              {tc("edit")}
            </button>
            <button
              onClick={() => onToggleActive(client)}
              className={
                inactive
                  ? "inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--status-green-bg)] bg-[var(--surface-card)] px-4 py-2.5 text-[13.5px] font-semibold text-[var(--status-green-fg)] hover:bg-[var(--status-green-bg)]"
                  : "inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--status-red-bg)] bg-[var(--surface-card)] px-4 py-2.5 text-[13.5px] font-semibold text-[var(--status-red-fg)] hover:bg-[var(--status-red-bg)]"
              }
            >
              <Power className="size-[14px]" strokeWidth={2} />
              {inactive ? t("Reactivate") : t("Deactivate")}
            </button>
            <button
              onClick={() => setConfirmDeleteOpen(true)}
              title={tc("delete")}
              className="flex size-[38px] flex-shrink-0 items-center justify-center rounded-[10px] border border-[var(--status-red-bg)] bg-[var(--surface-card)] text-[var(--status-red-fg)] hover:bg-[var(--status-red-bg)]"
            >
              <Trash2 className="size-[16px]" strokeWidth={2} />
            </button>
          </>
        }
      >
        <ViewSection title={t("Overview")}>
          <ViewField label={t("Type")} value={<TypeBadge type={client.clientType} />} />
          <ViewField label={t("GSTIN")} value={client.gstin || null} />
          <ViewField label={t("Billing Address")} value={client.billingAddress} full />
        </ViewSection>

        <ViewSection title={t("Primary Contact")}>
          <ViewField label={t("Name")} value={client.primaryContact.name} />
          <ViewField label={t("Designation")} value={client.primaryContact.designation} />
          <ViewField label={t("Phone")} value={client.primaryContact.phone} />
          <ViewField label={t("Email")} value={client.primaryContact.email} />
        </ViewSection>

        {client.additionalContacts.length > 0 && (
          <ViewSection title={t("Additional Contacts")}>
            <div className="col-span-full flex flex-col gap-2">
              {client.additionalContacts.map((c, i) => (
                <div key={i} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-page)] px-3 py-2 text-[12.5px]">
                  <div className="font-semibold text-[var(--text-heading)]">
                    {c.name} <span className="font-normal text-[var(--text-subtle)]">· {c.designation}</span>
                  </div>
                  <div className="text-[var(--text-subtle)]">
                    {c.phone} · {c.email}
                  </div>
                </div>
              ))}
            </div>
          </ViewSection>
        )}

        {client.contract && (
          <ViewSection title={t("Contract Details")}>
            <ViewField label={t("Start Date")} value={formatDate(client.contract.contractStartDate)} />
            <ViewField label={t("End Date")} value={client.contract.contractEndDate ? formatDate(client.contract.contractEndDate) : t("Ongoing")} />
            <ViewField label={t("Credit Terms")} value={t("{{days}} days", { days: client.contract.creditTermsDays })} />
            <ViewField
              label={t("Preferred Vehicle Types")}
              value={client.contract.preferredVehicleTypes.length > 0 ? client.contract.preferredVehicleTypes.map((v) => t(vehicleTypeLabels[v])).join(", ") : null}
            />
            {client.contract.rateCard.length > 0 && (
              <div className="col-span-full mt-1 flex flex-col gap-2">
                {client.contract.rateCard.map((r) => (
                  <div key={r.id} className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-page)] px-3 py-2 text-[12.5px]">
                    <div>
                      <span className="font-semibold text-[var(--text-heading)]">{t(vehicleTypeLabels[r.vehicleType])}</span>
                      <span className="ml-2 text-[var(--text-subtle)]">{r.zone}</span>
                    </div>
                    <div className="font-mono font-semibold text-[var(--text-body)]">
                      {[r.ratePerKm ? `₹${r.ratePerKm}/km` : "", r.flatRate ? `₹${r.flatRate} flat` : ""].filter(Boolean).join(" · ") || "—"}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ViewSection>
        )}

        {client.notes && (
          <ViewSection title={t("Notes")}>
            <ViewField label={t("Notes")} value={client.notes} full />
          </ViewSection>
        )}

        <ViewSection title={t("Activity & Stats")}>
          <ViewField label={t("Total Requests")} value={stats?.totalRequestsCount ?? 0} />
          <ViewField label={t("Completed Trips")} value={stats?.totalCompletedTrips ?? 0} />
          <ViewField label={t("Total Revenue")} value={formatInr(stats?.totalRevenue ?? 0)} />
          <ViewField label={t("Last Request")} value={stats?.lastRequestDate ?? null} />
          <ViewField label={t("Avg. Requests / Month")} value={stats?.avgRequestsPerMonth ?? 0} />
        </ViewSection>

        <ViewSection title={t("Record")}>
          <ViewField label={t("Created")} value={formatDate(client.createdAt)} />
          <ViewField label={t("Last Updated")} value={formatDate(client.updatedAt)} />
        </ViewSection>
      </DetailScreen>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title={t("Delete client?")}
        message={t("This will permanently delete {{name}}. This action can't be undone.", { name: client.companyName })}
        confirmLabel={tc("delete")}
        submitting={deleting}
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={async () => {
          setDeleting(true)
          const ok = await onDelete(client)
          setDeleting(false)
          setConfirmDeleteOpen(false)
          if (ok) onBack()
        }}
      />
    </>
  )
}

import { useTranslation } from "react-i18next"
import { ViewOverlay } from "@/components/shell/ViewOverlay"
import { ViewField, ViewSection } from "@/components/shell/ViewField"
import { TypeBadge } from "@/components/client-master/TypeBadge"
import { StatusBadge } from "@/components/client-master/StatusBadge"
import { formatDate, formatInr, vehicleTypeLabels } from "@/lib/client-utils"
import type { Client, ClientStats } from "@/types/client"

interface ClientViewModalProps {
  client: Client | null
  stats: ClientStats | undefined
  onClose: () => void
  onEdit: () => void
}

export function ClientViewModal({ client, stats, onClose, onEdit }: ClientViewModalProps) {
  const { t } = useTranslation("clients")
  const { t: tc } = useTranslation("common")

  if (!client) return null

  return (
    <ViewOverlay
      open={!!client}
      onClose={onClose}
      onEdit={onEdit}
      editLabel={tc("edit")}
      eyebrow={t("Client Detail")}
      title={client.companyName}
      badge={<StatusBadge status={client.status} />}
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
    </ViewOverlay>
  )
}

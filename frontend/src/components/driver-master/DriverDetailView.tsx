import { useState } from "react"
import { Pencil, Power, Trash2 } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { DetailScreen } from "@/components/shell/DetailScreen"
import { ViewField, ViewSection } from "@/components/shell/ViewField"
import { ConfirmDialog } from "@/components/shell/ConfirmDialog"
import { StatusBadge } from "@/components/driver-master/StatusBadge"
import { ClassPill } from "@/components/driver-master/ClassPill"
import { RatingChip } from "@/components/driver-master/RatingChip"
import { dateCellMeta, driverStatusMeta, formatDate } from "@/lib/driver-utils"
import type { Driver } from "@/types/driver"

const PORTAL_STATUS_STYLE: Record<string, string> = {
  active: "bg-[var(--status-green-bg)] text-[var(--status-green-fg)]",
  invited: "bg-[var(--status-amber-bg)] text-[var(--status-amber-fg)]",
  inactive: "bg-[var(--surface-page)] text-[var(--text-subtle)]",
}

interface DriverDetailViewProps {
  driver: Driver
  onBack: () => void
  onEdit: () => void
  onToggleActive: (d: Driver) => void
  onInvite: (d: Driver) => void
  onDelete: (d: Driver) => Promise<boolean>
}

export function DriverDetailView({ driver, onBack, onEdit, onToggleActive, onInvite, onDelete }: DriverDetailViewProps) {
  const { t } = useTranslation("drivers")
  const { t: tc } = useTranslation("common")
  const inactive = driver.status === "inactive"
  const lic = dateCellMeta(driver.licenseExpiry)
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  return (
    <>
      <DetailScreen
        eyebrow={t("Driver Detail")}
        title={driver.name}
        badge={<StatusBadge status={driver.status} />}
        onBack={onBack}
        actions={
          <>
            {driver.portalAccount ? (
              <span className={cn("flex-shrink-0 rounded-full px-2.5 py-1 text-[11.5px] font-bold", PORTAL_STATUS_STYLE[driver.portalAccount.status])}>
                {t("Portal: {{status}}", { status: t(driver.portalAccount.status) })}
              </span>
            ) : (
              <button
                onClick={() => onInvite(driver)}
                className="flex-shrink-0 rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-2.5 text-[13.5px] font-semibold text-[var(--text-body)] hover:bg-[var(--surface-page)]"
              >
                {t("Invite to Driver Portal")}
              </button>
            )}
            <button
              onClick={onEdit}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-2.5 text-[13.5px] font-semibold text-[var(--text-body)] hover:bg-[var(--surface-page)]"
            >
              <Pencil className="size-[14px]" strokeWidth={2} />
              {tc("edit")}
            </button>
            <button
              onClick={() => onToggleActive(driver)}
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
          <ViewField label={t("Employee ID")} value={driver.empId} />
          <ViewField label={t("Phone")} value={driver.phone} />
          <ViewField label={t("Status")} value={t(driverStatusMeta[driver.status].label)} />
          <ViewField label={t("Employment Type")} value={driver.employmentType} />
          <ViewField label={t("Base Depot")} value={driver.depot} />
          <ViewField label={t("Date of Joining")} value={formatDate(driver.doj)} />
          <ViewField label={t("Shift Preference")} value={driver.shiftPref} />
          <ViewField label={t("Rating")} value={<RatingChip rating={driver.rating} />} />
        </ViewSection>

        <ViewSection title={t("License & Compliance")}>
          <ViewField
            full
            label={t("License Classes")}
            value={
              <div className="mt-1 flex flex-wrap gap-1">
                {driver.classes.map((c) => (
                  <ClassPill key={c} label={c} />
                ))}
              </div>
            }
          />
          <ViewField label={t("License No.")} value={driver.licenseNo} />
          <ViewField label={t("Issuing Authority")} value={driver.authority} />
          <ViewField label={t("License Expiry")} value={<span style={{ color: lic.color, fontWeight: lic.fontWeight }}>{lic.text}</span>} />
          {driver.hazmatExpiry && <ViewField label={t("Hazmat Cert. Expiry")} value={formatDate(driver.hazmatExpiry)} />}
          {driver.refrigeratedExpiry && <ViewField label={t("Refrigerated Cert. Expiry")} value={formatDate(driver.refrigeratedExpiry)} />}
          {driver.oversizedExpiry && <ViewField label={t("Oversized Cert. Expiry")} value={formatDate(driver.oversizedExpiry)} />}
          {driver.defensiveExpiry && <ViewField label={t("Defensive Driving Expiry")} value={formatDate(driver.defensiveExpiry)} />}
        </ViewSection>

        <ViewSection title={t("Duty & Assignment")}>
          <ViewField label={t("Duty Hours Today")} value={`${driver.dutyToday} hrs`} />
          <ViewField label={t("Duty Hours This Week")} value={`${driver.dutyWeek} hrs`} />
          <ViewField label={t("Current Vehicle")} value={driver.assignVehicle || null} />
          <ViewField label={t("Current Route")} value={driver.assignRoute || null} />
        </ViewSection>

        <ViewSection title={t("Personal")}>
          <ViewField label={t("Address")} value={driver.address} full />
          <ViewField label={t("Emergency Contact")} value={driver.emergency} />
        </ViewSection>

        {driver.leave.length > 0 && (
          <ViewSection title={t("Leave History")}>
            <div className="col-span-full flex flex-col gap-2">
              {driver.leave.map((l, i) => (
                <div key={i} className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-page)] px-3 py-2 text-[12.5px]">
                  <div>
                    <span className="font-semibold text-[var(--text-heading)]">{l.range}</span>
                    <div className="text-[var(--text-subtle)]">{l.reason}</div>
                  </div>
                  {l.current && <span className="text-[11.5px] font-bold text-[var(--status-blue-dot)]">{t("Current")}</span>}
                </div>
              ))}
            </div>
          </ViewSection>
        )}

        <ViewSection title={t("Trip History & Stats")}>
          <ViewField label={t("Total Trips")} value={driver.stats.trips} />
          <ViewField label={t("Distance Covered")} value={`${driver.stats.distance.toLocaleString()} km`} />
          <ViewField label={t("On-Time %")} value={`${driver.stats.onTime}%`} />
          <ViewField label={t("Incidents")} value={driver.stats.incidents} />
          {driver.trips.length > 0 && (
            <div className="col-span-full mt-1 flex flex-col gap-2">
              {driver.trips.slice(0, 5).map((tr, i) => (
                <div key={i} className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-page)] px-3 py-2 text-[12.5px]">
                  <div>
                    <span className="font-semibold text-[var(--text-heading)]">{tr.route}</span>
                    <span className="ml-2 text-[var(--text-subtle)]">{tr.date}</span>
                    <div className="text-[var(--text-subtle)]">
                      {tr.vehicle} · {tr.distance}
                    </div>
                  </div>
                  <span className="text-[11.5px] font-bold" style={{ color: tr.onTime ? "var(--status-green-fg)" : "var(--status-red-fg)" }}>
                    {tr.rating}
                  </span>
                </div>
              ))}
            </div>
          )}
        </ViewSection>

        {driver.portalAccount && (
          <ViewSection title={t("Driver Portal Account")}>
            <ViewField label={t("Email")} value={driver.portalAccount.email} />
            <ViewField label={t("Account Status")} value={driver.portalAccount.status} />
          </ViewSection>
        )}
      </DetailScreen>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title={t("Delete driver?")}
        message={t("This will permanently delete {{name}}. This action can't be undone.", { name: driver.name })}
        confirmLabel={tc("delete")}
        submitting={deleting}
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={async () => {
          setDeleting(true)
          const ok = await onDelete(driver)
          setDeleting(false)
          setConfirmDeleteOpen(false)
          if (ok) onBack()
        }}
      />
    </>
  )
}

import { useState } from "react"
import { ArrowLeft, Trash2 } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { StatusBadge } from "@/components/driver-master/StatusBadge"
import { DriverAvatar } from "@/components/driver-master/DriverAvatar"
import { BasicInfoTab } from "@/components/driver-master/tabs/BasicInfoTab"
import { LicenseCertsTab } from "@/components/driver-master/tabs/LicenseCertsTab"
import { AvailabilityDutyTab } from "@/components/driver-master/tabs/AvailabilityDutyTab"
import { TripHistoryTab } from "@/components/driver-master/tabs/TripHistoryTab"
import { InvitePortalModal } from "@/components/driver-master/InvitePortalModal"
import { ConfirmDialog } from "@/components/shell/ConfirmDialog"
import type { UseDriverMaster } from "@/hooks/useDriverMaster"
import type { DriverDrawerTab } from "@/types/driver"

const PORTAL_STATUS_STYLE: Record<string, string> = {
  active: "bg-[var(--status-green-bg)] text-[var(--status-green-fg)]",
  invited: "bg-[var(--status-amber-bg)] text-[var(--status-amber-fg)]",
  inactive: "bg-[var(--surface-page)] text-[var(--text-subtle)]",
}

interface DriverDrawerProps {
  vm: UseDriverMaster
}

export function DriverDrawer({ vm }: DriverDrawerProps) {
  const { t } = useTranslation("drivers")
  const { t: tc } = useTranslation("common")
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const TABS_ADD: { key: DriverDrawerTab; label: string }[] = [
    { key: "basic", label: t("Basic Info") },
    { key: "license", label: t("License & Certs") },
    { key: "duty", label: t("Availability") },
  ]

  const TABS_EDIT: { key: DriverDrawerTab; label: string }[] = [
    { key: "basic", label: t("Basic Info") },
    { key: "license", label: t("License & Certs") },
    { key: "duty", label: t("Availability & Duty") },
    { key: "trips", label: t("Trip History") },
  ]

  if (!vm.drawerOpen) return null

  const isAdd = vm.drawerMode === "add"
  const tabs = isAdd ? TABS_ADD : TABS_EDIT
  const hasErrors = Object.keys(vm.errors).length > 0

  return (
    <div className="flex flex-col rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)]">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-[22px] py-[18px]">
        <div className="flex min-w-0 items-center gap-[13px]">
          <button
            onClick={vm.closeDrawer}
            className="flex size-[34px] flex-shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-body)] hover:bg-[var(--surface-page)]"
          >
            <ArrowLeft className="size-[17px]" strokeWidth={2} />
          </button>
          {!isAdd && <DriverAvatar id={vm.form.id ?? ""} initials={vm.form.initials} size={44} />}
          <div className="min-w-0">
            <div className="text-[11px] font-bold tracking-[.06em] text-[var(--text-subtle)] uppercase">
              {isAdd ? t("New Driver") : t("Driver Profile")}
            </div>
            <div className="mt-[5px] flex items-center gap-2.5">
              <h2 className="m-0 text-lg font-extrabold tracking-tight">{isAdd ? vm.form.name || t("New Driver") : vm.form.name}</h2>
              {!isAdd && <StatusBadge status={vm.form.status} />}
            </div>
          </div>
        </div>
        {!isAdd && (
          <div className="flex flex-shrink-0 items-center gap-2">
            {vm.form.portalAccount ? (
              <span className={cn("flex-shrink-0 rounded-full px-2.5 py-1 text-[11.5px] font-bold", PORTAL_STATUS_STYLE[vm.form.portalAccount.status])}>
                {t("Portal: {{status}}", { status: t(vm.form.portalAccount.status) })}
              </span>
            ) : (
              <button
                onClick={vm.openPortalInvite}
                className="flex-shrink-0 rounded-[9px] border border-[var(--border-default)] bg-[var(--surface-card)] px-3 py-2 text-[12.5px] font-bold text-[var(--text-body)] hover:bg-[var(--surface-page)]"
              >
                {t("Invite to Driver Portal")}
              </button>
            )}
            {vm.form.id && (
              <button
                onClick={() => setConfirmDeleteOpen(true)}
                title={tc("delete")}
                className="flex size-[34px] flex-shrink-0 items-center justify-center rounded-lg border border-[var(--status-red-bg)] bg-[var(--surface-card)] text-[var(--status-red-fg)] hover:bg-[var(--status-red-bg)]"
              >
                <Trash2 className="size-[16px]" strokeWidth={2} />
              </button>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-shrink-0 gap-0.5 overflow-x-auto border-b border-[var(--border-subtle)] px-4">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => vm.setActiveTab(tab.key)}
            className={cn(
              "border-none bg-transparent px-3 py-[13px] text-[13px] font-bold whitespace-nowrap",
              vm.activeTab === tab.key ? "text-[var(--status-blue-dot)] shadow-[inset_0_-2px_0_#2563eb]" : "text-[var(--text-subtle)]"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="px-[22px] py-5">
        {vm.activeTab === "basic" && <BasicInfoTab form={vm.form} errors={vm.errors} setFormField={vm.setFormField} />}
        {vm.activeTab === "license" && (
          <LicenseCertsTab
            form={vm.form}
            errors={vm.errors}
            setFormField={vm.setFormField}
            toggleClass={vm.toggleClass}
            toggleCert={vm.toggleCert}
            onUpload={(label) => vm.showToast(t("📎 Attach document — {{label}}", { label }))}
          />
        )}
        {vm.activeTab === "duty" && (
          <AvailabilityDutyTab
            form={vm.form}
            setFormField={vm.setFormField}
            setShiftPref={vm.setShiftPref}
            onMarkLeave={vm.markOnLeave}
            onMarkAvailable={vm.markAvailable}
          />
        )}
        {vm.activeTab === "trips" && !isAdd && <TripHistoryTab form={vm.form} />}
      </div>

      <div className="flex flex-shrink-0 items-center justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--surface-card)] px-[22px] py-3.5">
        {hasErrors ? (
          <span className="text-xs font-semibold text-[var(--status-red-fg)]">
            {t("{{count}} field(s) need attention", { count: Object.keys(vm.errors).length })}
          </span>
        ) : (
          <span className="text-xs text-[var(--text-subtle)]">{isAdd ? t("Fields marked * are required") : t("Changes apply on save")}</span>
        )}
        <div className="flex flex-shrink-0 gap-[9px]">
          <button
            onClick={vm.closeDrawer}
            className="rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-2.5 text-[13.5px] font-semibold text-[var(--text-body)] hover:bg-[var(--surface-page)]"
          >
            {tc("cancel")}
          </button>
          <button
            onClick={vm.saveForm}
            disabled={vm.submitting}
            className="rounded-[10px] border-none bg-[var(--status-blue-dot)] px-[18px] py-2.5 text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {vm.submitting ? tc("saving") : isAdd ? t("Add Driver") : t("Save Changes")}
          </button>
        </div>
      </div>

      <InvitePortalModal vm={vm} />

      <ConfirmDialog
        open={confirmDeleteOpen}
        title={t("Delete driver?")}
        message={t("This will permanently delete {{name}}. This action can't be undone.", { name: vm.form.name })}
        confirmLabel={tc("delete")}
        submitting={deleting}
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={async () => {
          if (!vm.form.id) return
          setDeleting(true)
          const ok = await vm.deleteDriver(vm.form.id, vm.form.name)
          setDeleting(false)
          setConfirmDeleteOpen(false)
          if (ok) vm.closeDrawer()
        }}
      />
    </div>
  )
}

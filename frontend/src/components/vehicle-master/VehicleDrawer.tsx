import { useState } from "react"
import { ArrowLeft, Trash2 } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { StatusBadge } from "@/components/vehicle-master/StatusBadge"
import { BasicInfoTab } from "@/components/vehicle-master/tabs/BasicInfoTab"
import { ComplianceTab } from "@/components/vehicle-master/tabs/ComplianceTab"
import { MaintenanceTab } from "@/components/vehicle-master/tabs/MaintenanceTab"
import { AssignmentTab } from "@/components/vehicle-master/tabs/AssignmentTab"
import { ConfirmDialog } from "@/components/shell/ConfirmDialog"
import type { UseVehicleMaster } from "@/hooks/useVehicleMaster"
import type { DrawerTab } from "@/types/vehicle"

interface VehicleDrawerProps {
  vm: UseVehicleMaster
}

const TABS_ADD: { key: DrawerTab; label: string }[] = [
  { key: "basic", label: "Basic Info" },
  { key: "compliance", label: "Compliance" },
]

const TABS_EDIT: { key: DrawerTab; label: string }[] = [
  { key: "basic", label: "Basic Info" },
  { key: "compliance", label: "Compliance & Docs" },
  { key: "maint", label: "Maintenance" },
  { key: "assign", label: "Assignment" },
]

export function VehicleDrawer({ vm }: VehicleDrawerProps) {
  const { t } = useTranslation("fleet")
  const { t: tc } = useTranslation("common")
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  if (!vm.drawerOpen) return null

  const isAdd = vm.drawerMode === "add"
  const tabs = isAdd ? TABS_ADD : TABS_EDIT
  const hasErrors = Object.keys(vm.errors).length > 0

  return (
    <div className="flex flex-col rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)]">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-[22px] py-[18px]">
        <div className="flex min-w-0 items-center gap-3">
          <button
            onClick={vm.closeDrawer}
            className="flex size-[34px] flex-shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-body)] hover:bg-[var(--surface-page)]"
          >
            <ArrowLeft className="size-[17px]" strokeWidth={2} />
          </button>
          <div className="min-w-0">
            <div className="text-[11px] font-bold tracking-[.06em] text-[var(--text-subtle)] uppercase">
              {isAdd ? t("New Vehicle") : t("Vehicle Detail")}
            </div>
            <div className="mt-[5px] flex items-center gap-2.5">
              <h2 className="m-0 font-mono text-lg font-extrabold tracking-tight">
                {isAdd ? vm.form.regNo || t("New Vehicle") : vm.form.regNo}
              </h2>
              {!isAdd && <StatusBadge status={vm.form.status} />}
            </div>
          </div>
        </div>
        {!isAdd && vm.form.id && (
          <button
            onClick={() => setConfirmDeleteOpen(true)}
            title={tc("delete")}
            className="flex size-[34px] flex-shrink-0 items-center justify-center rounded-lg border border-[var(--status-red-bg)] bg-[var(--surface-card)] text-[var(--status-red-fg)] hover:bg-[var(--status-red-bg)]"
          >
            <Trash2 className="size-[16px]" strokeWidth={2} />
          </button>
        )}
      </div>

      <div className="flex flex-shrink-0 gap-0.5 overflow-x-auto border-b border-[var(--border-subtle)] px-4">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => vm.setActiveTab(tab.key)}
            className={cn(
              "border-none bg-transparent px-3 py-[13px] text-[13px] font-bold whitespace-nowrap",
              vm.activeTab === tab.key
                ? "text-[var(--status-blue-dot)] shadow-[inset_0_-2px_0_#2563eb]"
                : "text-[var(--text-subtle)]"
            )}
          >
            {t(tab.label)}
          </button>
        ))}
      </div>

      <div className="px-[22px] py-5">
        {vm.activeTab === "basic" && (
          <BasicInfoTab
            form={vm.form}
            errors={vm.errors}
            setFormField={vm.setFormField}
            toggleCargo={vm.toggleCargo}
            toggleTailLift={vm.toggleTailLift}
            toggleGps={vm.toggleGps}
          />
        )}
        {vm.activeTab === "compliance" && (
          <ComplianceTab
            form={vm.form}
            errors={vm.errors}
            setFormField={vm.setFormField}
            onUpload={(label) => vm.showToast(t("📎 Attach document — {{label}}", { label }))}
          />
        )}
        {vm.activeTab === "maint" && !isAdd && (
          <MaintenanceTab form={vm.form} setFormField={vm.setFormField} toggleMaintenanceStatus={vm.toggleMaintenanceStatus} />
        )}
        {vm.activeTab === "assign" && !isAdd && <AssignmentTab form={vm.form} />}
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
            {vm.submitting ? tc("saving") : isAdd ? t("Add Vehicle") : t("Save Changes")}
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title={t("Delete vehicle?")}
        message={t("This will permanently delete {{regNo}}. This action can't be undone.", { regNo: vm.form.regNo })}
        confirmLabel={tc("delete")}
        submitting={deleting}
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={async () => {
          if (!vm.form.id) return
          setDeleting(true)
          const ok = await vm.deleteVehicle(vm.form.id, vm.form.regNo)
          setDeleting(false)
          setConfirmDeleteOpen(false)
          if (ok) vm.closeDrawer()
        }}
      />
    </div>
  )
}

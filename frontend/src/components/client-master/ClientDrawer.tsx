import { useState } from "react"
import { ArrowLeft, Trash2 } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { StatusBadge } from "@/components/client-master/StatusBadge"
import { BasicInfoTab } from "@/components/client-master/tabs/BasicInfoTab"
import { ContactsTab } from "@/components/client-master/tabs/ContactsTab"
import { ContractRatesTab } from "@/components/client-master/tabs/ContractRatesTab"
import { RequestHistoryTab } from "@/components/client-master/tabs/RequestHistoryTab"
import { StatsTab } from "@/components/client-master/tabs/StatsTab"
import { ConfirmDialog } from "@/components/shell/ConfirmDialog"
import { computeClientStats, requestsForClient } from "@/lib/client-utils"
import { initialRequests } from "@/lib/mock-data/requests"
import type { UseClientMaster } from "@/hooks/useClientMaster"
import type { ClientDrawerTab } from "@/types/client"

interface ClientDrawerProps {
  cm: UseClientMaster
}

export function ClientDrawer({ cm }: ClientDrawerProps) {
  const { t } = useTranslation("clients")
  const { t: tCommon } = useTranslation("common")
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  if (!cm.drawerOpen || !cm.selectedClient) return null

  const { cf, selectedClient } = cm
  const isContracted = cf.form.clientType === "contracted"

  const tabs: { key: ClientDrawerTab; label: string }[] = [
    { key: "basic", label: t("Basic Info") },
    { key: "contacts", label: t("Contacts") },
    ...(isContracted ? [{ key: "contract" as const, label: t("Contract & Rates") }] : []),
    { key: "history", label: t("Request History") },
    { key: "stats", label: t("Stats") },
  ]

  const clientRequests = requestsForClient(selectedClient, initialRequests)
  const stats = computeClientStats(selectedClient, initialRequests)
  const hasErrors = Object.keys(cf.errors).length > 0

  return (
    <div className="flex flex-col rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-card)]">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-[22px] py-[18px]">
        <div className="flex min-w-0 items-center gap-3">
          <button
            onClick={cm.closeDrawer}
            className="flex size-[34px] flex-shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-body)] hover:bg-[var(--surface-page)]"
          >
            <ArrowLeft className="size-[17px]" strokeWidth={2} />
          </button>
          <div className="min-w-0">
            <div className="text-[11px] font-bold tracking-[.06em] text-[var(--text-subtle)] uppercase">{t("Client Detail")}</div>
            <div className="mt-[5px] flex items-center gap-2.5">
              <h2 className="m-0 truncate text-lg font-extrabold tracking-tight">{cf.form.companyName}</h2>
              <StatusBadge status={cf.form.status} />
            </div>
          </div>
        </div>
        <button
          onClick={() => setConfirmDeleteOpen(true)}
          title={tCommon("delete")}
          className="flex size-[34px] flex-shrink-0 items-center justify-center rounded-lg border border-[var(--status-red-bg)] bg-[var(--surface-card)] text-[var(--status-red-fg)] hover:bg-[var(--status-red-bg)]"
        >
          <Trash2 className="size-[16px]" strokeWidth={2} />
        </button>
      </div>

      <div className="flex flex-shrink-0 gap-0.5 overflow-x-auto border-b border-[var(--border-subtle)] px-4">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => cm.setActiveTab(t.key)}
            className={cn(
              "border-none bg-transparent px-3 py-[13px] text-[13px] font-bold whitespace-nowrap",
              cm.activeTab === t.key ? "text-[var(--status-blue-dot)] shadow-[inset_0_-2px_0_#2563eb]" : "text-[var(--text-subtle)]"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="px-[22px] py-5">
        {cm.activeTab === "basic" && <BasicInfoTab form={cf.form} errors={cf.errors} setFormField={cf.setFormField} />}
        {cm.activeTab === "contacts" && (
          <ContactsTab
            form={cf.form}
            errors={cf.errors}
            setPrimaryContactField={cf.setPrimaryContactField}
            addContact={cf.addContact}
            updateContact={cf.updateContact}
            removeContact={cf.removeContact}
          />
        )}
        {cm.activeTab === "contract" && isContracted && (
          <ContractRatesTab
            form={cf.form}
            errors={cf.errors}
            setFormField={cf.setFormField}
            addRateRow={cf.addRateRow}
            updateRateRow={cf.updateRateRow}
            removeRateRow={cf.removeRateRow}
            togglePreferredVehicle={cf.togglePreferredVehicle}
          />
        )}
        {cm.activeTab === "history" && <RequestHistoryTab requests={clientRequests} />}
        {cm.activeTab === "stats" && <StatsTab stats={stats} />}
      </div>

      <div className="flex flex-shrink-0 items-center justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--surface-card)] px-[22px] py-3.5">
        {hasErrors ? (
          <span className="text-xs font-semibold text-[var(--status-red-fg)]">{t("{{count}} field(s) need attention", { count: Object.keys(cf.errors).length })}</span>
        ) : (
          <span className="text-xs text-[var(--text-subtle)]">{t("Changes apply on save")}</span>
        )}
        <div className="flex flex-shrink-0 gap-[9px]">
          <button
            onClick={cm.closeDrawer}
            className="rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-2.5 text-[13.5px] font-semibold text-[var(--text-body)] hover:bg-[var(--surface-page)]"
          >
            {tCommon("cancel")}
          </button>
          <button
            onClick={cm.saveDrawer}
            className="rounded-[10px] border-none bg-[var(--status-blue-dot)] px-[18px] py-2.5 text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110"
          >
            {t("Save Changes")}
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title={t("Delete client?")}
        message={t("This will permanently delete {{name}}. This action can't be undone.", { name: selectedClient.companyName })}
        confirmLabel={tCommon("delete")}
        submitting={deleting}
        onCancel={() => setConfirmDeleteOpen(false)}
        onConfirm={async () => {
          setDeleting(true)
          const ok = await cm.deleteClient(selectedClient)
          setDeleting(false)
          setConfirmDeleteOpen(false)
          if (ok) cm.closeDrawer()
        }}
      />
    </div>
  )
}

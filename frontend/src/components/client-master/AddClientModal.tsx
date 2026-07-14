import { useEffect, useState } from "react"
import { X } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { useClientForm } from "@/hooks/useClientForm"
import { errorMessage } from "@/services/apiClient"
import { BasicInfoTab } from "@/components/client-master/tabs/BasicInfoTab"
import { ContactsTab } from "@/components/client-master/tabs/ContactsTab"
import type { Client } from "@/types/client"

interface AddClientModalProps {
  open: boolean
  initialCompanyName?: string
  onClose: () => void
  onCreated: (client: Client) => void
}

type ModalTab = "basic" | "contacts"

export function AddClientModal({ open, initialCompanyName, onClose, onCreated }: AddClientModalProps) {
  const { t } = useTranslation("clients")
  const { t: tCommon } = useTranslation("common")
  const cf = useClientForm()
  const [tab, setTab] = useState<ModalTab>("basic")
  const [attempted, setAttempted] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  useEffect(() => {
    if (!open) return
    cf.resetForm()
    if (initialCompanyName) cf.setFormField("companyName", initialCompanyName)
    setTab("basic")
    setAttempted(false)
    setSubmitError(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialCompanyName])

  if (!open) return null

  const hasErrors = Object.keys(cf.errors).length > 0

  const handleCreate = async () => {
    setAttempted(true)
    setSubmitError(null)
    try {
      const created = await cf.submit()
      if (!created) {
        setTab(cf.errors.companyName || cf.errors.billingAddress || cf.errors.primaryContactName || cf.errors.primaryContactPhone || cf.errors.primaryContactEmail ? "basic" : "contacts")
        return
      }
      onCreated(created)
    } catch (err) {
      setSubmitError(errorMessage(err))
    }
  }

  return (
    <>
      <div className="animate-in fade-in fixed inset-0 z-[170] bg-[rgba(8,12,20,.5)] duration-150" onClick={onClose} />
      <div className="animate-in zoom-in-95 fixed top-1/2 left-1/2 z-[180] flex max-h-[88vh] w-[94vw] max-w-[560px] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl bg-[var(--surface-card)] shadow-[0_24px_60px_rgba(8,12,20,.3)] duration-150">
        <div className="flex flex-shrink-0 items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-[22px] py-[18px]">
          <div>
            <div className="text-[17px] font-extrabold tracking-tight">{t("Add New Client")}</div>
            <div className="mt-0.5 text-[12.5px] text-[var(--text-subtle)]">{t("Creates a record in Client Master you can complete later.")}</div>
          </div>
          <button onClick={onClose} className="flex size-[30px] flex-shrink-0 items-center justify-center rounded-lg border-none bg-[var(--surface-page)] text-[var(--text-muted)]">
            <X className="size-[18px]" strokeWidth={2} />
          </button>
        </div>

        <div className="flex flex-shrink-0 gap-0.5 border-b border-[var(--border-subtle)] px-[22px]">
          {([
            { key: "basic" as const, label: t("Basic Info") },
            { key: "contacts" as const, label: t("Contacts") },
          ]).map((tabItem) => (
            <button
              key={tabItem.key}
              onClick={() => setTab(tabItem.key)}
              className={cn(
                "border-none bg-transparent px-3 py-[11px] text-[13px] font-bold whitespace-nowrap",
                tab === tabItem.key ? "text-[var(--status-blue-dot)] shadow-[inset_0_-2px_0_#2563eb]" : "text-[var(--text-subtle)]"
              )}
            >
              {tabItem.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-[22px] py-5">
          {tab === "basic" ? (
            <BasicInfoTab form={cf.form} errors={attempted ? cf.errors : {}} setFormField={cf.setFormField} />
          ) : (
            <ContactsTab
              form={cf.form}
              errors={attempted ? cf.errors : {}}
              setPrimaryContactField={cf.setPrimaryContactField}
              addContact={cf.addContact}
              updateContact={cf.updateContact}
              removeContact={cf.removeContact}
            />
          )}
        </div>

        <div className="flex flex-shrink-0 items-center justify-between gap-3 border-t border-[var(--border-subtle)] px-[22px] py-3.5">
          {submitError ? (
            <span className="text-xs font-semibold text-[var(--status-red-fg)]">{submitError}</span>
          ) : attempted && hasErrors ? (
            <span className="text-xs font-semibold text-[var(--status-red-fg)]">{t("{{count}} field(s) need attention", { count: Object.keys(cf.errors).length })}</span>
          ) : (
            <span className="text-xs text-[var(--text-subtle)]">{t("Fields marked * are required")}</span>
          )}
          <div className="flex flex-shrink-0 gap-[9px]">
            <button onClick={onClose} className="rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-2.5 text-[13.5px] font-semibold text-[var(--text-body)] hover:bg-[var(--surface-page)]">
              {tCommon("cancel")}
            </button>
            <button
              onClick={handleCreate}
              disabled={cf.submitting}
              className="rounded-[10px] border-none bg-[var(--status-blue-dot)] px-[18px] py-2.5 text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110 disabled:opacity-60"
            >
              {cf.submitting ? t("Adding…") : t("Add Client")}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

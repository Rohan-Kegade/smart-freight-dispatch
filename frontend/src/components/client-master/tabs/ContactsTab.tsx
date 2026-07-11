import { Plus, Trash2 } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import type { ClientFormErrors } from "@/lib/client-utils"
import type { ClientContact, ClientForm } from "@/types/client"

interface ContactsTabProps {
  form: ClientForm
  errors: ClientFormErrors
  setPrimaryContactField: <K extends keyof ClientContact>(key: K, value: ClientContact[K]) => void
  addContact: () => void
  updateContact: <K extends keyof ClientContact>(index: number, key: K, value: ClientContact[K]) => void
  removeContact: (index: number) => void
}

const inputClass = (hasError = false) =>
  cn("w-full rounded-[9px] border px-[11px] py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none", hasError ? "border-[var(--status-red-dot)] bg-[var(--status-red-bg)]" : "border-[var(--border-default)] bg-[var(--surface-card)]")

export function ContactsTab({ form, errors, setPrimaryContactField, addContact, updateContact, removeContact }: ContactsTabProps) {
  const { t } = useTranslation("clients")
  const { t: tCommon } = useTranslation("common")
  return (
    <div className="flex flex-col gap-[22px]">
      <div>
        <div className="mb-2.5 text-xs font-bold tracking-[.05em] text-[var(--text-body)] uppercase">{t("Primary Contact")}</div>
        <div className="grid grid-cols-1 gap-3.5 min-[500px]:grid-cols-2">
          <div>
            <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Name *")}</label>
            <input
              value={form.primaryContact.name}
              onChange={(e) => setPrimaryContactField("name", e.target.value)}
              placeholder={t("Full name")}
              className={inputClass(!!errors.primaryContactName)}
            />
            {errors.primaryContactName && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{errors.primaryContactName}</div>}
          </div>
          <div>
            <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Designation")}</label>
            <input
              value={form.primaryContact.designation}
              onChange={(e) => setPrimaryContactField("designation", e.target.value)}
              placeholder={t("e.g. Logistics Manager")}
              className={inputClass()}
            />
          </div>
          <div>
            <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Phone *")}</label>
            <input
              value={form.primaryContact.phone}
              onChange={(e) => setPrimaryContactField("phone", e.target.value)}
              placeholder="+91 98200 12345"
              className={inputClass(!!errors.primaryContactPhone)}
            />
            {errors.primaryContactPhone && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{errors.primaryContactPhone}</div>}
          </div>
          <div>
            <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{tCommon("email")}</label>
            <input
              value={form.primaryContact.email}
              onChange={(e) => setPrimaryContactField("email", e.target.value)}
              placeholder="name@company.com"
              className={inputClass(!!errors.primaryContactEmail)}
            />
            {errors.primaryContactEmail && <div className="mt-1 text-[11px] font-semibold text-[var(--status-red-fg)]">{errors.primaryContactEmail}</div>}
          </div>
        </div>
      </div>

      <div>
        <div className="mb-2.5 flex items-center justify-between">
          <div className="text-xs font-bold tracking-[.05em] text-[var(--text-body)] uppercase">{t("Additional Contacts")}</div>
          <button onClick={addContact} className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[var(--status-blue-dot)]">
            <Plus className="size-3.5" strokeWidth={2.4} />
            {t("Add contact")}
          </button>
        </div>

        {form.additionalContacts.length === 0 ? (
          <div className="rounded-[11px] border border-dashed border-[var(--border-subtle)] p-5 text-center text-[12.5px] text-[var(--text-subtle)]">
            {t("No additional contacts yet.")}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {form.additionalContacts.map((c, i) => (
              <div key={i} className="rounded-[11px] border border-[var(--border-subtle)] p-3.5">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-[11px] font-bold tracking-[.04em] text-[var(--text-subtle)] uppercase">{t("Contact {{n}}", { n: i + 1 })}</span>
                  <button onClick={() => removeContact(i)} className="flex size-7 items-center justify-center rounded-lg text-[var(--text-subtle)] hover:bg-[var(--status-red-bg)] hover:text-[var(--status-red-fg)]">
                    <Trash2 className="size-[15px]" strokeWidth={1.9} />
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-2.5 min-[500px]:grid-cols-2">
                  <input value={c.name} onChange={(e) => updateContact(i, "name", e.target.value)} placeholder={t("Full name")} className={inputClass()} />
                  <input value={c.designation} onChange={(e) => updateContact(i, "designation", e.target.value)} placeholder={t("Designation")} className={inputClass()} />
                  <input value={c.phone} onChange={(e) => updateContact(i, "phone", e.target.value)} placeholder={tCommon("phone")} className={inputClass()} />
                  <input value={c.email} onChange={(e) => updateContact(i, "email", e.target.value)} placeholder={tCommon("email")} className={inputClass()} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

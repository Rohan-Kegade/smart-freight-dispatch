import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { SettingsSaveBar } from "@/components/settings/SettingsSaveBar"
import { ToggleSwitch } from "@/components/vehicle-master/ToggleSwitch"
import type { UseNotificationsTab } from "@/hooks/useNotificationsTab"
import type { NotificationChannel } from "@/types/settings"

const channelLabels: Record<NotificationChannel, string> = { sms: "SMS", whatsapp: "WhatsApp", email: "Email", inApp: "In-app" }
const channels: NotificationChannel[] = ["inApp", "email", "sms", "whatsapp"]

export function NotificationsTab({ tab }: { tab: UseNotificationsTab }) {
  const { t } = useTranslation("settings")
  const { t: tCommon } = useTranslation("common")
  if (tab.loading || !tab.form) return <div className="text-[13px] text-[var(--text-subtle)]">{tCommon("loading")}</div>
  const { form } = tab

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className="m-0 mb-1 text-[15px] font-bold text-[var(--text-heading)]">{t("Notifications & Templates")}</h2>
        <p className="m-0 text-[13px] text-[var(--text-muted)]">{t("Which events notify who, over which channel, and the message they receive.")}</p>
      </div>

      <div className="flex flex-col gap-4">
        {form.events.map((event) => (
          <div key={event.key} className="rounded-2xl border border-[var(--border-subtle)] p-4 sm:p-5">
            <div className="mb-3 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="text-[13.5px] font-bold text-[var(--text-heading)]">{event.label}</div>
                <div className="mt-0.5 text-[12px] text-[var(--text-subtle)]">{event.description}</div>
              </div>
              <ToggleSwitch on={event.enabled} onToggle={() => tab.toggleEventEnabled(event.key)} />
            </div>

            <div className={cn("flex flex-col gap-3", !event.enabled && "pointer-events-none opacity-40")}>
              <div>
                <div className="mb-1.5 text-[11px] font-bold tracking-[.04em] text-[var(--text-subtle)] uppercase">{t("Channels")}</div>
                <div className="flex flex-wrap gap-2">
                  {channels.map((c) => {
                    const active = event.channels.includes(c)
                    return (
                      <button
                        key={c}
                        onClick={() => tab.toggleChannel(event.key, c)}
                        className={cn(
                          "rounded-full border px-3 py-1.5 text-[12px] font-semibold",
                          active ? "border-[var(--status-blue-dot)] bg-[var(--status-blue-bg)] text-[var(--status-blue-fg)]" : "border-[var(--border-default)] bg-[var(--surface-card)] text-[var(--text-body)]"
                        )}
                      >
                        {t(channelLabels[c])}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <div className="mb-1.5 text-[11px] font-bold tracking-[.04em] text-[var(--text-subtle)] uppercase">{t("Message Template")}</div>
                <textarea
                  rows={2}
                  value={event.template}
                  onChange={(e) => tab.setTemplate(event.key, e.target.value)}
                  className="w-full resize-vertical rounded-[9px] border border-[var(--border-default)] bg-[var(--surface-card)] px-[11px] py-2.5 font-mono text-[12.5px] text-[var(--text-heading)] outline-none"
                />
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {event.placeholders.map((p) => (
                    <span key={p} className="rounded-full bg-[var(--surface-page)] px-2 py-0.5 font-mono text-[10.5px] text-[var(--text-muted)]">
                      {`{{${p}}}`}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2">
        <div>
          <label className="mb-[6px] block text-xs font-semibold text-[var(--text-body)]">{t("Notify this many days before document expiry")}</label>
          <input
            type="number"
            min={1}
            value={form.documentExpiryLeadDays}
            onChange={(e) => tab.setDocumentExpiryLeadDays(Number(e.target.value))}
            className="w-full rounded-[9px] border border-[var(--border-default)] bg-[var(--surface-card)] px-[11px] py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none"
          />
        </div>
        <div>
          <label className="mb-[6px] block text-xs font-semibold text-[var(--text-body)]">{t("Notify this many hours before duty-hour limit")}</label>
          <input
            type="number"
            min={0}
            value={form.dutyHourWarningLeadHours}
            onChange={(e) => tab.setDutyHourWarningLeadHours(Number(e.target.value))}
            className="w-full rounded-[9px] border border-[var(--border-default)] bg-[var(--surface-card)] px-[11px] py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none"
          />
        </div>
      </div>

      <SettingsSaveBar dirty={tab.dirty} saving={tab.saving} onSave={tab.save} onCancel={tab.cancel} />
    </div>
  )
}

import { cn } from "@/lib/utils"
import { SettingsSaveBar } from "@/components/settings/SettingsSaveBar"
import { ToggleSwitch } from "@/components/vehicle-master/ToggleSwitch"
import type { UseNotificationsTab } from "@/hooks/useNotificationsTab"
import type { NotificationChannel } from "@/types/settings"

const channelLabels: Record<NotificationChannel, string> = { sms: "SMS", whatsapp: "WhatsApp", email: "Email", inApp: "In-app" }
const channels: NotificationChannel[] = ["inApp", "email", "sms", "whatsapp"]

export function NotificationsTab({ tab }: { tab: UseNotificationsTab }) {
  if (tab.loading || !tab.form) return <div className="text-[13px] text-[#98a2b3]">Loading…</div>
  const { form } = tab

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className="m-0 mb-1 text-[15px] font-bold text-[#0f172a]">Notifications & Templates</h2>
        <p className="m-0 text-[13px] text-[#64748b]">Which events notify who, over which channel, and the message they receive.</p>
      </div>

      <div className="flex flex-col gap-4">
        {form.events.map((event) => (
          <div key={event.key} className="rounded-2xl border border-[#e8ebef] p-4 sm:p-5">
            <div className="mb-3 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="text-[13.5px] font-bold text-[#0f172a]">{event.label}</div>
                <div className="mt-0.5 text-[12px] text-[#98a2b3]">{event.description}</div>
              </div>
              <ToggleSwitch on={event.enabled} onToggle={() => tab.toggleEventEnabled(event.key)} />
            </div>

            <div className={cn("flex flex-col gap-3", !event.enabled && "pointer-events-none opacity-40")}>
              <div>
                <div className="mb-1.5 text-[11px] font-bold tracking-[.04em] text-[#98a2b3] uppercase">Channels</div>
                <div className="flex flex-wrap gap-2">
                  {channels.map((c) => {
                    const active = event.channels.includes(c)
                    return (
                      <button
                        key={c}
                        onClick={() => tab.toggleChannel(event.key, c)}
                        className={cn(
                          "rounded-full border px-3 py-1.5 text-[12px] font-semibold",
                          active ? "border-[#2563eb] bg-[#eef4ff] text-[#1d4ed8]" : "border-[#d5dae1] bg-white text-[#475467]"
                        )}
                      >
                        {channelLabels[c]}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <div className="mb-1.5 text-[11px] font-bold tracking-[.04em] text-[#98a2b3] uppercase">Message Template</div>
                <textarea
                  rows={2}
                  value={event.template}
                  onChange={(e) => tab.setTemplate(event.key, e.target.value)}
                  className="w-full resize-vertical rounded-[9px] border border-[#d5dae1] bg-white px-[11px] py-2.5 font-mono text-[12.5px] text-[#14171c] outline-none"
                />
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {event.placeholders.map((p) => (
                    <span key={p} className="rounded-full bg-[#f4f6f8] px-2 py-0.5 font-mono text-[10.5px] text-[#667085]">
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
          <label className="mb-[6px] block text-xs font-semibold text-[#475467]">Notify this many days before document expiry</label>
          <input
            type="number"
            min={1}
            value={form.documentExpiryLeadDays}
            onChange={(e) => tab.setDocumentExpiryLeadDays(Number(e.target.value))}
            className="w-full rounded-[9px] border border-[#d5dae1] bg-white px-[11px] py-2.5 text-[13.5px] text-[#14171c] outline-none"
          />
        </div>
        <div>
          <label className="mb-[6px] block text-xs font-semibold text-[#475467]">Notify this many hours before duty-hour limit</label>
          <input
            type="number"
            min={0}
            value={form.dutyHourWarningLeadHours}
            onChange={(e) => tab.setDutyHourWarningLeadHours(Number(e.target.value))}
            className="w-full rounded-[9px] border border-[#d5dae1] bg-white px-[11px] py-2.5 text-[13.5px] text-[#14171c] outline-none"
          />
        </div>
      </div>

      <SettingsSaveBar dirty={tab.dirty} saving={tab.saving} onSave={tab.save} onCancel={tab.cancel} />
    </div>
  )
}

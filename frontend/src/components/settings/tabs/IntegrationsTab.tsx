import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { MaskedField } from "@/components/settings/MaskedField"
import { SettingsSaveBar } from "@/components/settings/SettingsSaveBar"
import type { UseIntegrationsTab } from "@/hooks/useIntegrationsTab"
import type { IntegrationConfig, IntegrationConnectionStatus } from "@/types/settings"

const statusMeta: Record<IntegrationConnectionStatus, { label: string; bg: string; color: string }> = {
  connected: { label: "Connected", bg: "var(--status-green-bg)", color: "var(--status-green-fg)" },
  not_connected: { label: "Not Connected", bg: "var(--status-grey-bg)", color: "var(--text-muted)" },
  error: { label: "Error", bg: "var(--status-red-bg)", color: "var(--status-red-fg)" },
}

const cards: { key: keyof IntegrationConfig; title: string; description: string }[] = [
  { key: "aiVoice", title: "AI / Voice Parsing", description: "Powers the New Request screen's AI-assisted voice/text input parsing." },
  { key: "maps", title: "Maps / Geocoding", description: "Used for address geocoding, distance calculation and live map views." },
  { key: "smsGateway", title: "SMS / WhatsApp Gateway", description: "Delivers driver and client notifications configured in Notifications & Templates." },
]

export function IntegrationsTab({ tab }: { tab: UseIntegrationsTab }) {
  const { t } = useTranslation("settings")
  const { t: tCommon } = useTranslation("common")
  if (tab.loading || !tab.form) return <div className="text-[13px] text-[var(--text-subtle)]">{tCommon("loading")}</div>
  const { form } = tab

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className="m-0 mb-1 text-[15px] font-bold text-[var(--text-heading)]">{t("Integrations")}</h2>
        <p className="m-0 text-[13px] text-[var(--text-muted)]">{t("Provider credentials for external services this app depends on.")}</p>
      </div>

      <div className="flex flex-col gap-4">
        {cards.map(({ key, title, description }) => {
          const entry = form[key]
          const sm = statusMeta[entry.status]
          const isTesting = tab.testing === key
          return (
            <div key={key} className="rounded-2xl border border-[var(--border-subtle)] p-5">
              <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                  <div className="text-[13.5px] font-bold text-[var(--text-heading)]">{t(title)}</div>
                  <div className="mt-0.5 text-[12px] text-[var(--text-subtle)]">{t(description)}</div>
                </div>
                <span className="flex-shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold whitespace-nowrap" style={{ background: sm.bg, color: sm.color }}>
                  {t(sm.label)}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2">
                <div>
                  <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Provider")}</label>
                  <input
                    value={entry.provider}
                    onChange={(e) => tab.setProvider(key, e.target.value)}
                    className="w-full rounded-[9px] border border-[var(--border-default)] bg-[var(--surface-card)] px-[11px] py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none"
                  />
                </div>
                <MaskedField
                  label={t("API Key")}
                  value={entry.apiKey}
                  revealed={tab.revealed[key]}
                  onToggleReveal={() => tab.toggleReveal(key)}
                  onChange={(v) => tab.setApiKey(key, v)}
                  placeholder={t("Enter API key…")}
                />
              </div>

              <button
                onClick={() => tab.testConnection(key)}
                disabled={isTesting}
                className={cn(
                  "mt-3.5 rounded-[9px] border border-[var(--border-default)] bg-[var(--surface-card)] px-3.5 py-2 text-[12.5px] font-bold text-[var(--text-body)] hover:bg-[var(--surface-page)]",
                  isTesting && "opacity-60"
                )}
              >
                {isTesting ? t("Testing…") : t("Test Connection")}
              </button>
            </div>
          )
        })}
      </div>

      <SettingsSaveBar dirty={tab.dirty} saving={tab.saving} onSave={tab.save} onCancel={tab.cancel} />
    </div>
  )
}

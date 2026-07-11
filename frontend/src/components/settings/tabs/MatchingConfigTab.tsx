import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { ConfirmDialog } from "@/components/settings/ConfirmDialog"
import { SettingsSaveBar } from "@/components/settings/SettingsSaveBar"
import { ToggleSwitch } from "@/components/vehicle-master/ToggleSwitch"
import { matchingWeightMeta } from "@/types/settings"
import type { HardConstraints, MatchingWeightKey } from "@/types/settings"
import type { UseMatchingConfigTab } from "@/hooks/useMatchingConfigTab"

const weightKeys = Object.keys(matchingWeightMeta) as MatchingWeightKey[]

const constraintCopy: Record<keyof HardConstraints, { label: string; description: string }> = {
  blockExpiredDocuments: { label: "Never suggest vehicles with expired documents", description: "Excludes any vehicle with an expired RC, insurance, fitness or permit from recommendations, regardless of score." },
  blockDutyHourExceeded: { label: "Never suggest drivers exceeding duty-hour limit", description: "Excludes any driver already at or over the daily/weekly duty-hour limit set in Compliance & Thresholds." },
  blockCargoMismatch: { label: "Never suggest vehicle-cargo mismatches", description: "Excludes vehicles that can't physically or legally carry the request's cargo category (e.g. non-reefer for perishables)." },
}

export function MatchingConfigTab({ tab }: { tab: UseMatchingConfigTab }) {
  const { t } = useTranslation("settings")
  const { t: tCommon } = useTranslation("common")
  if (tab.loading || !tab.form) return <div className="text-[13px] text-[var(--text-subtle)]">{tCommon("loading")}</div>
  const { form } = tab

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h2 className="m-0 mb-1 text-[15px] font-bold text-[var(--text-heading)]">{t("Matching Engine Configuration")}</h2>
        <p className="m-0 text-[13px] text-[var(--text-muted)]">{t("Scoring weights the Matching Engine uses to rank vehicle/driver candidates for each request.")}</p>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className={cn("text-[13px] font-bold", tab.sumOk ? "text-[var(--status-green-fg)]" : "text-[var(--status-red-fg)]")}>
            {t("Total weight: {{sum}}%", { sum: tab.sum })} {tab.sumOk ? t("— balanced") : t("— must equal 100%")}
          </div>
          <div className="flex gap-2">
            {!tab.sumOk && (
              <button onClick={tab.normalize} className="rounded-[9px] border border-[var(--border-default)] bg-[var(--surface-card)] px-3 py-1.5 text-[12px] font-bold text-[var(--text-body)] hover:bg-[var(--surface-page)]">
                {t("Normalize to 100%")}
              </button>
            )}
            <button onClick={tab.resetToDefault} className="rounded-[9px] border border-[var(--border-default)] bg-[var(--surface-card)] px-3 py-1.5 text-[12px] font-bold text-[var(--text-body)] hover:bg-[var(--surface-page)]">
              {t("Reset to Default Weights")}
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {weightKeys.map((key) => {
            const meta = matchingWeightMeta[key]
            const value = form.weights[key]
            return (
              <div key={key} className="rounded-xl border border-[var(--border-subtle)] p-4">
                <div className="mb-1.5 flex items-center justify-between gap-3">
                  <span className="text-[13px] font-bold text-[var(--text-body)]">{t(meta.label)}</span>
                  <span className="font-mono text-[13px] font-bold text-[var(--status-blue-dot)]">{value}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={value}
                  onChange={(e) => tab.setWeight(key, Number(e.target.value))}
                  className="w-full accent-[#2563eb]"
                />
                <p className="m-0 mt-1.5 text-[11.5px] leading-relaxed text-[var(--text-subtle)]">{t(meta.hint)}</p>
              </div>
            )
          })}
        </div>
      </div>

      <div>
        <label className="mb-[6px] block text-xs font-semibold text-[var(--text-body)]">{t("Number of recommendations to show")}</label>
        <div className="flex items-center gap-3">
          <input type="range" min={1} max={10} value={form.recommendationCount} onChange={(e) => tab.setRecommendationCount(Number(e.target.value))} className="w-full max-w-[220px] accent-[#2563eb]" />
          <span className="font-mono text-[13px] font-bold text-[var(--text-body)]">{form.recommendationCount}</span>
        </div>
      </div>

      <div>
        <h3 className="m-0 mb-3 text-[13px] font-bold tracking-[.04em] text-[var(--text-body)] uppercase">{t("Hard Constraints — non-negotiable filters")}</h3>
        <div className="flex flex-col gap-3">
          {(Object.keys(constraintCopy) as (keyof HardConstraints)[]).map((key) => {
            const copy = constraintCopy[key]
            const on = form.hardConstraints[key]
            return (
              <div key={key} className="flex items-start justify-between gap-4 rounded-xl border border-[var(--border-subtle)] p-4">
                <div className="min-w-0">
                  <div className="text-[13px] font-bold text-[var(--text-body)]">{t(copy.label)}</div>
                  <div className="mt-0.5 text-[12px] text-[var(--text-subtle)]">{t(copy.description)}</div>
                  {!on && <div className="mt-1.5 text-[11.5px] font-bold text-[var(--status-red-fg)]">{t("⚠ Disabled — the engine may recommend candidates that violate this rule.")}</div>}
                </div>
                <ToggleSwitch on={on} onToggle={() => tab.requestToggleConstraint(key)} />
              </div>
            )
          })}
        </div>
      </div>

      <SettingsSaveBar dirty={tab.dirty} saving={tab.saving} onSave={tab.save} onCancel={tab.cancel} />

      <ConfirmDialog
        open={!!tab.constraintWarning}
        title={t("Disable hard constraint?")}
        message={t("This is a non-negotiable safety filter. Disabling it means the Matching Engine may recommend vehicles or drivers that violate this rule. This should only be done by a Super Admin, with a clear operational reason.")}
        confirmLabel={t("Disable anyway")}
        tone="danger"
        onConfirm={tab.confirmDisableConstraint}
        onCancel={tab.cancelConstraintWarning}
      />
    </div>
  )
}

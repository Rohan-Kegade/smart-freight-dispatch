import { Monitor, Moon, Sun } from "lucide-react"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import { SettingsSaveBar } from "@/components/settings/SettingsSaveBar"
import { navItems } from "@/lib/nav"
import { useTheme, type ThemeSetting } from "@/context/ThemeContext"
import { useLanguage } from "@/context/LanguageContext"
import { supportedLanguages, type LanguageCode } from "@/i18n/languages"
import type { UsePreferencesTab } from "@/hooks/usePreferencesTab"
import type { DateFormatPref, DistanceUnit, WeightUnit } from "@/types/settings"

const selectClass = cn("w-full appearance-none rounded-[9px] border border-[var(--border-default)] bg-[var(--surface-card)] px-[11px] py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none")

const dateFormats: DateFormatPref[] = ["dd-mm-yyyy", "mm-dd-yyyy", "yyyy-mm-dd"]
const distanceUnits: DistanceUnit[] = ["km", "miles"]
const weightUnits: WeightUnit[] = ["kg", "tons"]

const themeOptions: { value: ThemeSetting; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
]

export function PreferencesTab({ tab }: { tab: UsePreferencesTab }) {
  const { themeSetting, setTheme } = useTheme()
  const { language, setLanguage } = useLanguage()
  const { t: tNav } = useTranslation("nav")
  const { t } = useTranslation("settings")
  const { t: tCommon } = useTranslation("common")
  if (tab.loading || !tab.form) return <div className="text-[13px] text-[var(--text-subtle)]">{tCommon("loading")}</div>
  const { form, setField } = tab

  return (
    <div className="flex flex-col gap-7">
      <div>
        <h2 className="m-0 mb-1 text-[15px] font-bold text-[var(--text-heading)]">{t("General Preferences")}</h2>
        <p className="m-0 text-[13px] text-[var(--text-muted)]">{t("Personal display preferences for your account.")}</p>
      </div>

      <div className="grid grid-cols-1 gap-5 min-[560px]:grid-cols-2">
        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Date Format")}</label>
          <select value={form.dateFormat} onChange={(e) => setField("dateFormat", e.target.value as DateFormatPref)} className={selectClass}>
            {dateFormats.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Distance Unit")}</label>
          <select value={form.distanceUnit} onChange={(e) => setField("distanceUnit", e.target.value as DistanceUnit)} className={selectClass}>
            {distanceUnits.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Weight Unit")}</label>
          <select value={form.weightUnit} onChange={(e) => setField("weightUnit", e.target.value as WeightUnit)} className={selectClass}>
            {weightUnits.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Default Landing Page")}</label>
          <select value={form.defaultLandingPage} onChange={(e) => setField("defaultLandingPage", e.target.value)} className={selectClass}>
            {navItems
              .filter((item): item is typeof item & { to: string } => !!item.to)
              .map((item) => (
                <option key={item.to} value={item.to}>
                  {tNav(item.labelKey)}
                </option>
              ))}
          </select>
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Language")}</label>
          <select value={language} onChange={(e) => setLanguage(e.target.value as LanguageCode)} className={selectClass}>
            {supportedLanguages.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label} ({l.englishLabel})
              </option>
            ))}
          </select>
          <p className="mt-[5px] text-[11.5px] text-[var(--text-subtle)]">{t("Applies immediately — no need to save.")}</p>
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Theme")}</label>
          <div className="inline-flex rounded-[9px] border border-[var(--border-default)] bg-[var(--surface-card)] p-1">
            {themeOptions.map((opt) => {
              const active = themeSetting === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setTheme(opt.value)}
                  className={cn(
                    "flex items-center gap-1.5 rounded-[7px] px-3 py-1.5 text-[12.5px] font-semibold transition-colors",
                    active ? "bg-[var(--status-blue-bg)] text-[var(--status-blue-fg)]" : "text-[var(--text-muted)] hover:text-[var(--text-heading)]"
                  )}
                >
                  <opt.icon className="size-[14px]" strokeWidth={2} />
                  {t(opt.label)}
                </button>
              )
            })}
          </div>
          <p className="mt-[5px] text-[11.5px] text-[var(--text-subtle)]">{t("Applies immediately — no need to save.")}</p>
        </div>
      </div>

      <SettingsSaveBar dirty={tab.dirty} saving={tab.saving} onSave={tab.save} onCancel={tab.cancel} />
    </div>
  )
}

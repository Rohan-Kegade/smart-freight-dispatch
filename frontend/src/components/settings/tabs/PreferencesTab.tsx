import { cn } from "@/lib/utils"
import { SettingsSaveBar } from "@/components/settings/SettingsSaveBar"
import { navItems } from "@/lib/nav"
import type { UsePreferencesTab } from "@/hooks/usePreferencesTab"
import type { DateFormatPref, DistanceUnit, ThemePref, WeightUnit } from "@/types/settings"

const selectClass = cn("w-full appearance-none rounded-[9px] border border-[#d5dae1] bg-white px-[11px] py-2.5 text-[13.5px] text-[#14171c] outline-none")

const dateFormats: DateFormatPref[] = ["dd-mm-yyyy", "mm-dd-yyyy", "yyyy-mm-dd"]
const distanceUnits: DistanceUnit[] = ["km", "miles"]
const weightUnits: WeightUnit[] = ["kg", "tons"]
const themes: ThemePref[] = ["light", "dark"]

export function PreferencesTab({ tab }: { tab: UsePreferencesTab }) {
  if (tab.loading || !tab.form) return <div className="text-[13px] text-[#98a2b3]">Loading…</div>
  const { form, setField } = tab

  return (
    <div className="flex flex-col gap-7">
      <div>
        <h2 className="m-0 mb-1 text-[15px] font-bold text-[#0f172a]">General Preferences</h2>
        <p className="m-0 text-[13px] text-[#64748b]">Personal display preferences for your account.</p>
      </div>

      <div className="grid grid-cols-1 gap-5 min-[560px]:grid-cols-2">
        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Date Format</label>
          <select value={form.dateFormat} onChange={(e) => setField("dateFormat", e.target.value as DateFormatPref)} className={selectClass}>
            {dateFormats.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Distance Unit</label>
          <select value={form.distanceUnit} onChange={(e) => setField("distanceUnit", e.target.value as DistanceUnit)} className={selectClass}>
            {distanceUnits.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Weight Unit</label>
          <select value={form.weightUnit} onChange={(e) => setField("weightUnit", e.target.value as WeightUnit)} className={selectClass}>
            {weightUnits.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Default Landing Page</label>
          <select value={form.defaultLandingPage} onChange={(e) => setField("defaultLandingPage", e.target.value)} className={selectClass}>
            {navItems
              .filter((item): item is typeof item & { to: string } => !!item.to)
              .map((item) => (
                <option key={item.to} value={item.to}>
                  {item.label}
                </option>
              ))}
          </select>
        </div>

        <div>
          <label className="mb-[5px] block text-xs font-semibold text-[#475467]">Theme</label>
          <select value={form.theme} onChange={(e) => setField("theme", e.target.value as ThemePref)} className={selectClass}>
            {themes.map((t) => (
              <option key={t} value={t} className="capitalize">
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      <SettingsSaveBar dirty={tab.dirty} saving={tab.saving} onSave={tab.save} onCancel={tab.cancel} />
    </div>
  )
}

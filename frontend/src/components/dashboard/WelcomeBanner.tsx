import { useState } from "react"
import { Link } from "react-router-dom"
import { PartyPopper, X } from "lucide-react"
import { useTranslation } from "react-i18next"
import { settingsTabs } from "@/types/settings"

interface WelcomeBannerProps {
  name: string
}

export function WelcomeBanner({ name }: WelcomeBannerProps) {
  const { t } = useTranslation("dashboard")
  const [dismissed, setDismissed] = useState(false)
  if (dismissed) return null

  return (
    <div className="flex items-start gap-3.5 rounded-2xl border border-[var(--status-blue-bg)] bg-[var(--status-blue-bg)] p-4 sm:items-center sm:p-5">
      <div className="flex size-10 flex-shrink-0 items-center justify-center rounded-full bg-[var(--surface-card)]">
        <PartyPopper className="size-5 text-[var(--status-blue-dot)]" strokeWidth={2} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[14.5px] font-extrabold tracking-tight text-[var(--text-heading)]">{t("Welcome, {{name}} — let's set up your fleet", { name })}</div>
        <p className="m-0 mt-0.5 text-[13px] leading-relaxed text-[var(--text-body)]">
          {t("Your organization is ready. Start by adding vehicles and drivers, then fine-tune preferences in Settings.")}
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          <Link to="/fleet" className="rounded-[8px] border border-[var(--status-blue-bg)] bg-[var(--surface-card)] px-3 py-1.5 text-[12px] font-bold text-[var(--status-blue-fg)] hover:bg-[var(--status-blue-bg)]">
            {t("Add vehicles →")}
          </Link>
          <Link to="/drivers" className="rounded-[8px] border border-[var(--status-blue-bg)] bg-[var(--surface-card)] px-3 py-1.5 text-[12px] font-bold text-[var(--status-blue-fg)] hover:bg-[var(--status-blue-bg)]">
            {t("Add drivers →")}
          </Link>
          <Link to={`/settings/${settingsTabs[0]}`} className="rounded-[8px] border border-[var(--status-blue-bg)] bg-[var(--surface-card)] px-3 py-1.5 text-[12px] font-bold text-[var(--status-blue-fg)] hover:bg-[var(--status-blue-bg)]">
            {t("Configure Settings →")}
          </Link>
        </div>
      </div>
      <button onClick={() => setDismissed(true)} className="flex-shrink-0 rounded-lg p-1 text-[var(--text-muted)] hover:bg-black/5 hover:text-[var(--text-body)]" title={t("Dismiss")}>
        <X className="size-4" strokeWidth={2} />
      </button>
    </div>
  )
}

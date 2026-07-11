import { Check, LayoutGrid, TriangleAlert, X } from "lucide-react"
import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { cn } from "@/lib/utils"
import type { ModalStage, SelectedAssignment } from "@/types/match-assign"

interface ConfirmModalProps {
  sel: SelectedAssignment
  stage: ModalStage
  reqId: string
  clientName: string
  pickup: string
  drop: string
  notifyDriver: boolean
  notifyClient: boolean
  onToggleNotifyDriver: () => void
  onToggleNotifyClient: () => void
  onClose: () => void
  onConfirm: () => void
}

function CheckboxRow({ checked, onToggle, title, subtitle }: { checked: boolean; onToggle: () => void; title: string; subtitle: string }) {
  return (
    <label onClick={onToggle} className="flex cursor-pointer items-start gap-2.5">
      <span
        className={cn(
          "mt-px flex size-5 flex-shrink-0 items-center justify-center rounded-[6px]",
          checked ? "border-none bg-[var(--status-blue-dot)]" : "border-[1.5px] border-[var(--border-default)] bg-[var(--surface-card)]"
        )}
      >
        {checked && <Check className="size-3 text-white" strokeWidth={3} />}
      </span>
      <span>
        <span className="block text-[13.5px] font-semibold text-[var(--text-heading)]">{title}</span>
        <span className="block text-[11.5px] text-[var(--text-subtle)]">{subtitle}</span>
      </span>
    </label>
  )
}

export function ConfirmModal({
  sel,
  stage,
  reqId,
  clientName,
  pickup,
  drop,
  notifyDriver,
  notifyClient,
  onToggleNotifyDriver,
  onToggleNotifyClient,
  onClose,
  onConfirm,
}: ConfirmModalProps) {
  const { t } = useTranslation("matchAssign")
  const { t: tCommon } = useTranslation("common")
  const notifiedBits: string[] = []
  if (notifyDriver) notifiedBits.push(t("Driver notified"))
  if (notifyClient) notifiedBits.push(t("client emailed"))
  const notifiedNote = notifiedBits.length ? `✓ ${notifiedBits.join(" · ")}` : t("No notifications sent")

  return (
    <>
      <div className="animate-in fade-in fixed inset-0 z-[170] bg-[rgba(8,12,20,.5)] duration-150" onClick={onClose} />
      <div className="animate-in zoom-in-95 fixed top-1/2 left-1/2 z-[180] max-h-[90vh] w-[92vw] max-w-[440px] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-[var(--surface-card)] p-[22px] shadow-[0_24px_60px_rgba(8,12,20,.3)] duration-150">
        {stage === "confirm" ? (
          <>
            <div className="mb-3.5 flex items-start justify-between gap-2.5">
              <div>
                <div className="text-[17px] font-extrabold tracking-tight">{t("Confirm assignment")}</div>
                <div className="mt-0.5 text-[12.5px] text-[var(--text-subtle)]">{t("Review before assigning {{reqId}}", { reqId })}</div>
              </div>
              <button onClick={onClose} className="flex size-[30px] flex-shrink-0 items-center justify-center rounded-lg border-none bg-[var(--surface-page)] text-[var(--text-muted)]">
                <X className="size-[18px]" strokeWidth={2} />
              </button>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-sidebar)] px-3.5">
              <div className="flex justify-between gap-3 border-b border-[var(--border-subtle)] py-2.5">
                <span className="flex-shrink-0 text-[12.5px] font-semibold text-[var(--text-subtle)]">{t("Vehicle")}</span>
                <span className="text-right text-[13px] font-bold text-[var(--text-heading)]">
                  {sel.plate} · {sel.typeName}
                </span>
              </div>
              <div className="flex justify-between gap-3 border-b border-[var(--border-subtle)] py-2.5">
                <span className="flex-shrink-0 text-[12.5px] font-semibold text-[var(--text-subtle)]">{t("Driver")}</span>
                <span className="text-right text-[13px] font-bold text-[var(--text-heading)]">{sel.driver}</span>
              </div>
              <div className="flex justify-between gap-3 border-b border-[var(--border-subtle)] py-2.5">
                <span className="flex-shrink-0 text-[12.5px] font-semibold text-[var(--text-subtle)]">{t("Slot")}</span>
                <span className="text-right text-[13px] font-bold text-[var(--text-heading)]">{sel.slot}</span>
              </div>
              <div className="flex justify-between gap-3 border-b border-[var(--border-subtle)] py-2.5">
                <span className="flex-shrink-0 text-[12.5px] font-semibold text-[var(--text-subtle)]">{t("Route")}</span>
                <span className="text-right text-[13px] font-bold text-[var(--text-heading)]">
                  {pickup} → {drop}
                </span>
              </div>
              <div className="flex justify-between gap-3 py-2.5">
                <span className="flex-shrink-0 text-[12.5px] font-semibold text-[var(--text-subtle)]">{t("Est. cost / margin")}</span>
                <span className="text-right text-[13px] font-bold text-[var(--text-heading)]">
                  {sel.cost} · <span style={{ color: sel.marginColor, fontWeight: 800 }}>{sel.margin}</span>
                </span>
              </div>
            </div>

            {sel.isOverride && (
              <div className="mt-3 flex items-center gap-[7px] rounded-[9px] bg-[var(--status-amber-bg)] px-3 py-2.5 text-xs font-semibold text-[var(--status-amber-fg)]">
                <TriangleAlert className="size-3.5 flex-shrink-0" strokeWidth={2} />
                {t("Manual override — reason:")} <strong>{sel.overrideReason}</strong>
              </div>
            )}

            <div className="my-4 flex flex-col gap-2.5">
              <CheckboxRow checked={notifyDriver} onToggle={onToggleNotifyDriver} title={t("Notify driver")} subtitle={t("Sends assignment to {{driver}}'s app", { driver: sel.driver })} />
              <CheckboxRow
                checked={notifyClient}
                onToggle={onToggleNotifyClient}
                title={t("Notify client with confirmation")}
                subtitle={t("Emails {{clientName}} the booking confirmation", { clientName })}
              />
            </div>

            <div className="flex gap-2.5">
              <button onClick={onClose} className="flex-1 rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] py-2.5 text-[13.5px] font-bold text-[var(--text-body)]">
                {tCommon("cancel")}
              </button>
              <button
                onClick={onConfirm}
                className="flex-[2] rounded-[10px] border-none bg-[var(--status-blue-dot)] py-2.5 text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110"
              >
                {t("Confirm assignment")}
              </button>
            </div>
          </>
        ) : (
          <div className="px-1 pt-2 pb-1 text-center">
            <div className="animate-in zoom-in-50 mx-auto flex size-[62px] items-center justify-center rounded-full bg-[var(--status-green-dot)] shadow-[0_6px_18px_rgba(22,163,74,.35)] duration-300">
              <Check className="size-[34px] text-white" strokeWidth={2.6} />
            </div>
            <div className="mt-4 text-lg font-extrabold tracking-tight">{t("Assigned!")}</div>
            <div className="mt-1.5 text-[13.5px] leading-[1.5] text-[var(--text-muted)]">
              {t("Request")} <span className="font-mono font-bold text-[var(--text-body)]">{reqId}</span> {t("is now")}{" "}
              <span className="font-bold text-[var(--status-green-fg)]">{t("Scheduled")}</span>.
              <br />
              {sel.plate} · {sel.driver} · {sel.slot}
            </div>
            <div className="mt-3 inline-block rounded-[9px] bg-[var(--status-green-bg)] px-3 py-2 text-xs font-semibold text-[var(--status-green-fg)]">{notifiedNote}</div>
            <div className="mt-5 flex gap-2.5">
              <button onClick={onClose} className="flex-1 rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] py-2.5 text-[13.5px] font-bold text-[var(--text-body)]">
                {tCommon("close")}
              </button>
              <Link
                to="/tracking"
                className="flex flex-[2] items-center justify-center gap-[7px] rounded-[10px] border-none bg-[var(--status-blue-dot)] py-2.5 text-[13.5px] font-bold text-white no-underline shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110"
              >
                <LayoutGrid className="size-4" strokeWidth={2} />
                {t("View in Trip Tracking")}
              </Link>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

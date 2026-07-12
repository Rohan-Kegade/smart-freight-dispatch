import { useState } from "react"
import { Check, Copy, X } from "lucide-react"
import { useTranslation } from "react-i18next"
import type { UseDriverMaster } from "@/hooks/useDriverMaster"

const inputClass =
  "w-full rounded-[9px] border border-[var(--border-default)] bg-[var(--surface-card)] px-[11px] py-2.5 text-[13.5px] text-[var(--text-heading)] outline-none"

function CopyInviteLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false)
  const { t } = useTranslation("drivers")

  return (
    <div className="rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-page)] p-3">
      <div className="mb-1.5 break-all font-mono text-[12px] text-[var(--text-body)]">{url}</div>
      <button
        onClick={() => {
          navigator.clipboard.writeText(url)
          setCopied(true)
          setTimeout(() => setCopied(false), 2000)
        }}
        className="inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--border-default)] bg-[var(--surface-card)] px-2.5 py-1.5 text-[12px] font-bold text-[var(--text-body)] hover:bg-[var(--surface-page)]"
      >
        {copied ? <Check className="size-[13px]" strokeWidth={2.2} /> : <Copy className="size-[13px]" strokeWidth={1.8} />}
        {copied ? t("Copied") : t("Copy link")}
      </button>
    </div>
  )
}

export function InvitePortalModal({ vm }: { vm: UseDriverMaster }) {
  const { t } = useTranslation("drivers")
  const { t: tc } = useTranslation("common")
  if (!vm.portalInviteOpen) return null

  if (vm.portalInviteResult) {
    return (
      <>
        <div className="animate-in fade-in fixed inset-0 z-[170] bg-[rgba(8,12,20,.5)] duration-150" onClick={vm.closePortalInvite} />
        <div className="animate-in zoom-in-95 fixed top-1/2 left-1/2 z-[180] w-[92vw] max-w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-[var(--surface-card)] shadow-[0_24px_60px_rgba(8,12,20,.3)] duration-150">
          <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-[22px] py-[18px]">
            <div className="text-[16px] font-extrabold tracking-tight">{t("Invite created")}</div>
            <button onClick={vm.closePortalInvite} className="flex size-[30px] flex-shrink-0 items-center justify-center rounded-lg border-none bg-[var(--surface-page)] text-[var(--text-muted)]">
              <X className="size-[18px]" strokeWidth={2} />
            </button>
          </div>
          <div className="flex flex-col gap-3.5 px-[22px] py-5">
            <p className="m-0 text-[13px] text-[var(--text-body)]">
              {t("No email service is set up yet — share this link with")} <span className="font-semibold">{vm.portalInviteResult.user.email}</span>{" "}
              {t("directly so they can set a password and access the Driver Portal.")}
            </p>
            <CopyInviteLink url={vm.portalInviteResult.inviteUrl} />
          </div>
          <div className="flex justify-end gap-[9px] border-t border-[var(--border-subtle)] px-[22px] py-3.5">
            <button
              onClick={vm.closePortalInvite}
              className="rounded-[10px] border-none bg-[var(--status-blue-dot)] px-[18px] py-2.5 text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110"
            >
              {t("Done")}
            </button>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <div className="animate-in fade-in fixed inset-0 z-[170] bg-[rgba(8,12,20,.5)] duration-150" onClick={vm.closePortalInvite} />
      <div className="animate-in zoom-in-95 fixed top-1/2 left-1/2 z-[180] w-[92vw] max-w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-[var(--surface-card)] shadow-[0_24px_60px_rgba(8,12,20,.3)] duration-150">
        <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-[22px] py-[18px]">
          <div className="text-[16px] font-extrabold tracking-tight">{t("Invite to Driver Portal")}</div>
          <button onClick={vm.closePortalInvite} className="flex size-[30px] flex-shrink-0 items-center justify-center rounded-lg border-none bg-[var(--surface-page)] text-[var(--text-muted)]">
            <X className="size-[18px]" strokeWidth={2} />
          </button>
        </div>

        <div className="flex flex-col gap-3.5 px-[22px] py-5">
          <p className="m-0 text-[13px] text-[var(--text-body)]">
            {t("{{name}} will be able to log in to the self-service Driver Portal to see their trips, update availability, and submit proof of delivery.", { name: vm.form.name })}
          </p>
          <div>
            <label className="mb-[5px] block text-xs font-semibold text-[var(--text-body)]">{t("Email *")}</label>
            <input
              type="email"
              value={vm.portalInviteEmail}
              onChange={(e) => vm.setPortalInviteEmail(e.target.value)}
              placeholder="driver@example.com"
              className={inputClass}
            />
          </div>
          <p className="m-0 text-[12px] text-[var(--text-subtle)]">
            {t("No email is sent — you'll get a shareable invite link after creating this account.")}
          </p>
        </div>

        <div className="flex justify-end gap-[9px] border-t border-[var(--border-subtle)] px-[22px] py-3.5">
          <button onClick={vm.closePortalInvite} className="rounded-[10px] border border-[var(--border-default)] bg-[var(--surface-card)] px-4 py-2.5 text-[13.5px] font-semibold text-[var(--text-body)] hover:bg-[var(--surface-page)]">
            {tc("cancel")}
          </button>
          <button
            onClick={vm.submitPortalInvite}
            disabled={vm.portalInviting || !vm.portalInviteEmail.trim()}
            className="rounded-[10px] border-none bg-[var(--status-blue-dot)] px-[18px] py-2.5 text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110 disabled:opacity-60"
          >
            {vm.portalInviting ? tc("saving") : t("Create Invite")}
          </button>
        </div>
      </div>
    </>
  )
}

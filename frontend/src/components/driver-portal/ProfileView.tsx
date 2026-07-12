import { FileText } from "lucide-react"
import { cn } from "@/lib/utils"
import type { UseDriverPortal } from "@/hooks/useDriverPortal"
import type { DocumentState } from "@/types/driver-portal"

const DOC_COLOR: Record<DocumentState, { c: string; bg: string }> = {
  green: { c: "#15803d", bg: "#e7f6ec" },
  amber: { c: "#b45309", bg: "#fbf1e0" },
  red: { c: "#c0261c", bg: "#fbe9e9" },
}

const CERT_STYLE: Record<string, { bg: string; color: string }> = {
  Hazmat: { bg: "#fbe9e9", color: "#a52018" },
  "Cold-chain": { bg: "#e6f6fb", color: "#0e7490" },
}

interface ProfileViewProps {
  dp: UseDriverPortal
}

export function ProfileView({ dp }: ProfileViewProps) {
  const d = dp.driverProfile

  return (
    <>
      <div className="text-2xl font-extrabold tracking-tight">My Profile</div>

      <div className="my-4.5 flex items-center gap-3.5 rounded-2xl border border-[#eef1f4] bg-white p-4.5">
        <div className="flex size-14.5 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#64748b] to-[#475569] text-xl font-bold text-white">{d.initials}</div>
        <div className="min-w-0">
          <div className="text-lg font-extrabold tracking-tight">{d.name}</div>
          <div className="text-[13px] text-[#98a2b3]">{d.phone}</div>
        </div>
        <label className="ml-auto flex-shrink-0 cursor-pointer rounded-[9px] border border-[#dfe3e8] bg-white px-3.25 py-2 text-[12.5px] font-bold text-[#475467]">
          Edit photo
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) dp.onEditPhoto(file)
              e.target.value = ""
            }}
          />
        </label>
      </div>

      <div className="my-5.5 text-xs font-bold tracking-[.05em] text-[#98a2b3] uppercase">License &amp; certifications</div>
      <div className="rounded-2xl border border-[#eef1f4] bg-white px-4">
        <div className="flex items-center justify-between gap-3 border-b border-[#f0f2f5] py-3.25">
          <span className="text-[13px] font-semibold text-[#98a2b3]">License number</span>
          <span className="font-mono text-[13.5px] font-bold text-[#14171c]">{d.license}</span>
        </div>
        <div className="flex items-center justify-between gap-3 border-b border-[#f0f2f5] py-3.25">
          <span className="text-[13px] font-semibold text-[#98a2b3]">License class</span>
          <span className="font-mono text-[13.5px] font-bold text-[#14171c]">{d.licenseClass}</span>
        </div>
        <div className="flex items-center justify-between gap-3 py-3.25">
          <span className="text-[13px] font-semibold text-[#98a2b3]">Certifications</span>
          <div className="flex flex-wrap justify-end gap-1.5">
            {d.certs.map((c) => {
              const style = CERT_STYLE[c.label] ?? { bg: "#eef1f4", color: "#667085" }
              return (
                <span key={c.label} className="rounded-full px-2.5 py-0.75 text-[11.5px] font-bold" style={{ background: style.bg, color: style.color }}>
                  {c.label}
                </span>
              )
            })}
          </div>
        </div>
      </div>

      <div className="my-5.5 text-xs font-bold tracking-[.05em] text-[#98a2b3] uppercase">Document status</div>
      <div className="flex flex-col gap-2.5">
        {dp.documents.map((doc) => {
          const dc = DOC_COLOR[doc.state]
          return (
            <div key={doc.name} className={cn("flex items-center gap-3.25 rounded-[14px] border bg-white p-3.75", doc.state === "amber" ? "border-[#f2e1c2]" : "border-[#eef1f4]")}>
              <div className="flex size-9.5 flex-shrink-0 items-center justify-center rounded-[10px]" style={{ background: dc.bg, color: dc.c }}>
                <FileText className="size-4.5" strokeWidth={1.9} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold">{doc.name}</div>
                <div className="mt-0.5 text-[12.5px] font-bold" style={{ color: dc.c }}>
                  {doc.status}
                </div>
              </div>
              {doc.canRenew && (
                <label className="flex-shrink-0 cursor-pointer rounded-[9px] border border-[#d5dae1] bg-white px-3.25 py-2 text-[12.5px] font-bold text-[#344054]">
                  Renew
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) dp.onUploadDocument(doc.name, file)
                      e.target.value = ""
                    }}
                  />
                </label>
              )}
            </div>
          )
        })}
      </div>

      <div className="my-5.5 text-xs font-bold tracking-[.05em] text-[#98a2b3] uppercase">Contact &amp; account</div>
      <div className="rounded-2xl border border-[#eef1f4] bg-white px-4">
        <div className="flex flex-col gap-1.75 border-b border-[#f0f2f5] py-3.25">
          <label className="text-[13px] font-semibold text-[#98a2b3]">Phone number</label>
          <input value={dp.editPhone} onChange={(e) => dp.setEditPhone(e.target.value)} className="w-full rounded-[10px] border-[1.5px] border-[#d5dae1] px-3 py-2.75 text-[15px] text-[#14171c] outline-none" />
        </div>
        <div className="flex flex-col gap-1.75 border-b border-[#f0f2f5] py-3.25">
          <label className="text-[13px] font-semibold text-[#98a2b3]">Emergency contact</label>
          <input
            value={dp.editEmergency}
            onChange={(e) => dp.setEditEmergency(e.target.value)}
            className="w-full rounded-[10px] border-[1.5px] border-[#d5dae1] px-3 py-2.75 text-[15px] text-[#14171c] outline-none"
          />
        </div>
        <div className="flex items-center justify-between gap-3 py-3.25">
          <span className="text-[13px] font-semibold text-[#98a2b3]">Password</span>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault()
              dp.onChangePw()
            }}
            className="text-[13.5px] font-bold text-[#2563eb]"
          >
            Change password
          </a>
        </div>
      </div>

      <button onClick={dp.onSaveProfile} className="mt-4.5 w-full rounded-xl border-none bg-[#2563eb] py-3.5 text-[15px] font-bold text-white shadow-[0_3px_12px_rgba(37,99,235,.3)] hover:brightness-110">
        Save changes
      </button>
      <button onClick={dp.onLogout} className="mt-2.5 w-full rounded-xl border border-[#f0d4d4] bg-white py-3.25 text-sm font-bold text-[#c0261c]">
        Log out
      </button>
    </>
  )
}

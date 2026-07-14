import type { ReactNode } from "react"

export function ViewSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <div className="mb-2.5 text-[11px] font-bold tracking-[.06em] text-[var(--text-subtle)] uppercase">{title}</div>
      <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">{children}</div>
    </div>
  )
}

export function ViewField({ label, value, full }: { label: string; value: ReactNode; full?: boolean }) {
  const isEmpty = value === null || value === undefined || value === ""
  return (
    <div className={full ? "col-span-full" : undefined}>
      <div className="text-[11.5px] font-semibold text-[var(--text-subtle)]">{label}</div>
      <div className="mt-0.5 text-[13.5px] font-medium break-words text-[var(--text-heading)]">{isEmpty ? "—" : value}</div>
    </div>
  )
}

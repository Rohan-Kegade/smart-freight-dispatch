import { Link } from "react-router-dom"
import { ShieldAlert } from "lucide-react"
import { permissionModuleLabels } from "@/types/settings"
import type { PermissionModule } from "@/types/settings"

export function AccessDenied({ module }: { module: PermissionModule }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[var(--surface-page)] px-6 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-[var(--status-red-bg)]">
        <ShieldAlert className="size-7 text-[var(--status-red-fg)]" strokeWidth={1.8} />
      </div>
      <div>
        <h1 className="m-0 mb-1.5 text-[19px] font-extrabold tracking-tight text-[var(--text-heading)]">You don't have access to {permissionModuleLabels[module]}</h1>
        <p className="m-0 text-[13.5px] text-[var(--text-muted)]">Your role doesn't include view access to this section. Ask a Super Admin to update your role's permissions in Settings.</p>
      </div>
      <Link
        to="/dashboard"
        className="mt-2 rounded-[10px] bg-[var(--status-blue-dot)] px-4 py-2.5 text-[13.5px] font-bold text-white shadow-[0_2px_8px_rgba(37,99,235,.3)] hover:brightness-110"
      >
        Back to Dashboard
      </Link>
    </div>
  )
}

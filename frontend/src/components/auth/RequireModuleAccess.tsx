import type { ReactNode } from "react"
import { usePermissions } from "@/context/PermissionsContext"
import { AccessDenied } from "@/components/auth/AccessDenied"
import type { ModulePermissions, PermissionModule } from "@/types/settings"

interface RequireModuleAccessProps {
  module: PermissionModule
  action?: keyof ModulePermissions
  children: ReactNode
}

export function RequireModuleAccess({ module, action = "view", children }: RequireModuleAccessProps) {
  const { can, loading } = usePermissions()

  if (loading) return null
  if (!can(module, action)) return <AccessDenied module={module} />

  return <>{children}</>
}

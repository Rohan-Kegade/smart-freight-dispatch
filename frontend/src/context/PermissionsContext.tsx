import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { useLocation } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import { getMe, type PermissionMatrix } from "@/services/authService"
import type { ModulePermissions, PermissionModule } from "@/types/settings"

interface PermissionsContextValue {
  permissions: PermissionMatrix | null
  loading: boolean
  can: (module: PermissionModule, action: keyof ModulePermissions) => boolean
}

const PermissionsContext = createContext<PermissionsContextValue | null>(null)

export function PermissionsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const location = useLocation()
  const [permissions, setPermissions] = useState<PermissionMatrix | null>(null)
  const [loading, setLoading] = useState(true)

  // Re-fetched on every navigation (not just on login) — an admin changing a role's
  // permissions should take effect for that role's other logged-in users on their very next
  // page, not just after they log back in. Cheap: one GET, same cadence the old mock used.
  useEffect(() => {
    let alive = true
    if (!user) {
      setPermissions(null)
      setLoading(false)
      return
    }
    getMe().then((res) => {
      if (!alive) return
      setPermissions(res.permissions)
      setLoading(false)
    })
    return () => {
      alive = false
    }
  }, [user, location.pathname])

  const can = useMemo(() => {
    return (module: PermissionModule, action: keyof ModulePermissions) => permissions?.[module]?.[action] ?? false
  }, [permissions])

  const value = useMemo<PermissionsContextValue>(() => ({ permissions, loading, can }), [permissions, loading, can])

  return <PermissionsContext.Provider value={value}>{children}</PermissionsContext.Provider>
}

export function usePermissions(): PermissionsContextValue {
  const ctx = useContext(PermissionsContext)
  if (!ctx) throw new Error("usePermissions must be used within a PermissionsProvider")
  return ctx
}

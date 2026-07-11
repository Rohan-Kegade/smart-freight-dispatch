import { Navigate, Outlet, useLocation } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import { ThemeProvider } from "@/context/ThemeContext"
import { LanguageProvider } from "@/context/LanguageContext"
import { PermissionsProvider } from "@/context/PermissionsContext"

export function RequireAuth() {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()

  // Wait for the mount-time session bootstrap (rehydrating from a stored token) before
  // deciding to redirect — otherwise a refresh would flash a login redirect every time.
  if (loading) return null

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return (
    <ThemeProvider>
      <LanguageProvider>
        <PermissionsProvider>
          <Outlet />
        </PermissionsProvider>
      </LanguageProvider>
    </ThemeProvider>
  )
}

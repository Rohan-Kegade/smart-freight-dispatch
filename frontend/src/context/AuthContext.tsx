import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import {
  getMe,
  login as loginRequest,
  requestPasswordReset as requestPasswordResetRequest,
  type ForgotPasswordResult,
  type LoginResult,
  type PermissionMatrix,
} from "@/services/authService"
import { AUTH_TOKEN_STORAGE_KEY, setUnauthorizedHandler } from "@/services/apiClient"
import type { AuthUser } from "@/types/auth"

interface AuthContextValue {
  user: AuthUser | null
  permissions: PermissionMatrix | null
  isAuthenticated: boolean
  /** True until the mount-time session bootstrap (rehydrating from a stored token) resolves. */
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  requestPasswordReset: (email: string) => Promise<ForgotPasswordResult>
  /** Adopts an already-authenticated session (e.g. right after signup or accepting an invite) without re-submitting credentials through `login`. */
  setSession: (result: LoginResult) => void
  /** Refreshes the in-memory user record (e.g. after My Profile saves a new name/avatar) so the sidebar and everywhere else reflects it immediately, without a full re-login. */
  updateUser: (user: AuthUser) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [permissions, setPermissions] = useState<PermissionMatrix | null>(null)
  const [loading, setLoading] = useState(true)

  const clearSession = useCallback(() => {
    localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY)
    setUser(null)
    setPermissions(null)
  }, [])

  // A 401 from any API call (expired/invalid token) clears the session instead of leaving
  // the app stuck mid-request with a token that will never work again.
  useEffect(() => {
    setUnauthorizedHandler(clearSession)
    return () => setUnauthorizedHandler(null)
  }, [clearSession])

  // Session persists across a refresh now — rehydrate from the stored token via /me on mount.
  useEffect(() => {
    let alive = true
    if (!localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)) {
      setLoading(false)
      return
    }
    getMe()
      .then((res) => {
        if (!alive) return
        setUser(res.user)
        setPermissions(res.permissions)
      })
      .catch(() => {
        if (alive) localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY)
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const result = await loginRequest(email, password)
    localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, result.token)
    setUser(result.user)
    setPermissions(result.permissions)
  }, [])

  const logout = useCallback(() => {
    clearSession()
  }, [clearSession])

  const requestPasswordReset = useCallback(async (email: string) => {
    return requestPasswordResetRequest(email)
  }, [])

  const setSession = useCallback((result: LoginResult) => {
    localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, result.token)
    setUser(result.user)
    setPermissions(result.permissions)
  }, [])

  const updateUser = useCallback((next: AuthUser) => setUser(next), [])

  const value = useMemo<AuthContextValue>(
    () => ({ user, permissions, isAuthenticated: !!user, loading, login, logout, requestPasswordReset, setSession, updateUser }),
    [user, permissions, loading, login, logout, requestPasswordReset, setSession, updateUser]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider")
  return ctx
}

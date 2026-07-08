import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react"
import { login as loginRequest, requestPasswordReset as requestPasswordResetRequest, type LoginResult } from "@/services/authService"
import type { AuthUser } from "@/types/auth"

interface AuthContextValue {
  user: AuthUser | null
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  requestPasswordReset: (email: string) => Promise<void>
  /** Adopts an already-authenticated session (e.g. right after email verification during signup) without re-submitting credentials through `login`. */
  setSession: (result: LoginResult) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  // In-memory only, by design — no localStorage/sessionStorage. A refresh logs the user
  // out until this is backed by a real session (cookie or persisted JWT + refresh flow).
  const [user, setUser] = useState<AuthUser | null>(null)
  const [token, setToken] = useState<string | null>(null)

  const login = useCallback(async (email: string, password: string) => {
    const result = await loginRequest(email, password)
    setUser(result.user)
    setToken(result.token)
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    setToken(null)
  }, [])

  const requestPasswordReset = useCallback(async (email: string) => {
    await requestPasswordResetRequest(email)
  }, [])

  const setSession = useCallback((result: LoginResult) => {
    setUser(result.user)
    setToken(result.token)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ user, isAuthenticated: !!user && !!token, login, logout, requestPasswordReset, setSession }),
    [user, token, login, logout, requestPasswordReset, setSession]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider")
  return ctx
}

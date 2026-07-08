import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { updateUserPreferences } from "@/services/settingsService"

export type ThemeSetting = "light" | "dark" | "system"
export type ResolvedTheme = "light" | "dark"

interface ThemeContextValue {
  themeSetting: ThemeSetting
  resolvedTheme: ResolvedTheme
  setTheme: (setting: ThemeSetting) => void
}

const STORAGE_KEY = "fleetline:theme"
const ThemeContext = createContext<ThemeContextValue | null>(null)

function readInitialSetting(): ThemeSetting {
  if (typeof window === "undefined") return "system"
  const stored = window.localStorage.getItem(STORAGE_KEY)
  return stored === "light" || stored === "dark" || stored === "system" ? stored : "system"
}

function prefersDark(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches
}

function resolve(setting: ThemeSetting): ResolvedTheme {
  return setting === "system" ? (prefersDark() ? "dark" : "light") : setting
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeSetting, setThemeSetting] = useState<ThemeSetting>(readInitialSetting)
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() => resolve(readInitialSetting()))

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, themeSetting)
    setResolvedTheme(resolve(themeSetting))

    if (themeSetting !== "system") return
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    const onChange = () => setResolvedTheme(resolve("system"))
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [themeSetting])

  useEffect(() => {
    document.documentElement.classList.toggle("dark", resolvedTheme === "dark")
    return () => {
      document.documentElement.classList.remove("dark")
    }
  }, [resolvedTheme])

  const setTheme = useCallback((setting: ThemeSetting) => {
    setThemeSetting(setting)
    updateUserPreferences({ theme: setting })
  }, [])

  const value = useMemo<ThemeContextValue>(
    () => ({ themeSetting, resolvedTheme, setTheme }),
    [themeSetting, resolvedTheme, setTheme]
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error("useTheme must be used within a ThemeProvider")
  return ctx
}

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import i18n, { loadLanguage } from "@/i18n"
import { defaultLanguage, isRtl, supportedLanguages, type LanguageCode } from "@/i18n/languages"
import { updateUserPreferences } from "@/services/settingsService"

interface LanguageContextValue {
  language: LanguageCode
  setLanguage: (code: LanguageCode) => void
}

const STORAGE_KEY = "fleetline:language"
const LanguageContext = createContext<LanguageContextValue | null>(null)

function readInitialLanguage(): LanguageCode {
  if (typeof window === "undefined") return defaultLanguage
  const stored = window.localStorage.getItem(STORAGE_KEY)
  return stored && supportedLanguages.some((l) => l.code === stored) ? stored : defaultLanguage
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>(readInitialLanguage)

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, language)
    let cancelled = false
    void loadLanguage(language).then(() => {
      if (cancelled) return
      void i18n.changeLanguage(language)
      document.documentElement.lang = language
      document.documentElement.dir = isRtl(language) ? "rtl" : "ltr"
    })
    return () => {
      cancelled = true
    }
  }, [language])

  const setLanguage = useCallback((code: LanguageCode) => {
    setLanguageState(code)
    updateUserPreferences({ language: code })
  }, [])

  const value = useMemo<LanguageContextValue>(() => ({ language, setLanguage }), [language, setLanguage])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error("useLanguage must be used within a LanguageProvider")
  return ctx
}

import i18n from "i18next"
import { initReactI18next } from "react-i18next"
import { defaultLanguage } from "@/i18n/languages"

// English is bundled eagerly (needed synchronously at boot, before any user preference
// loads) — every other language is loaded lazily via loadLanguage() only when selected, to
// avoid firing 100+ concurrent module requests at Vite's dev server on every page load.
const englishModules = import.meta.glob("./locales/en/*.json", { eager: true }) as Record<string, { default: Record<string, unknown> }>
// Non-eager map of every locale file, used to lazily pull in a language the first time it's needed.
const allModules = import.meta.glob("./locales/*/*.json") as Record<string, () => Promise<{ default: Record<string, unknown> }>>

export const namespaces: string[] = []
const resources: Record<string, Record<string, Record<string, unknown>>> = { en: {} }

for (const path in englishModules) {
  const match = path.match(/\.\/locales\/en\/([^/]+)\.json$/)
  if (!match) continue
  const [, ns] = match
  resources.en[ns] = englishModules[path].default
  if (!namespaces.includes(ns)) namespaces.push(ns)
}

void i18n.use(initReactI18next).init({
  resources,
  lng: defaultLanguage,
  fallbackLng: defaultLanguage,
  ns: namespaces,
  defaultNS: "common",
  interpolation: { escapeValue: false },
  returnEmptyString: false,
})

const loadedLanguages = new Set(["en"])

/** Dynamically imports every namespace for `lang` and registers it with i18next — a no-op
 *  after the first call for a given language, so switching back and forth is instant. */
export async function loadLanguage(lang: string): Promise<void> {
  if (loadedLanguages.has(lang)) return
  const entries = Object.entries(allModules).filter(([path]) => path.startsWith(`./locales/${lang}/`))
  await Promise.all(
    entries.map(async ([path, loader]) => {
      const match = path.match(/\.\/locales\/[^/]+\/([^/]+)\.json$/)
      if (!match) return
      const mod = await loader()
      i18n.addResourceBundle(lang, match[1], mod.default, true, true)
    })
  )
  loadedLanguages.add(lang)
}

export default i18n

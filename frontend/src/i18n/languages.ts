export interface LanguageMeta {
  code: string
  label: string
  englishLabel: string
  rtl: boolean
}

export const supportedLanguages: LanguageMeta[] = [
  { code: "en", label: "English", englishLabel: "English", rtl: false },
  { code: "es", label: "Español", englishLabel: "Spanish", rtl: false },
  { code: "fr", label: "Français", englishLabel: "French", rtl: false },
  { code: "de", label: "Deutsch", englishLabel: "German", rtl: false },
  { code: "hi", label: "हिन्दी", englishLabel: "Hindi", rtl: false },
  { code: "zh", label: "中文", englishLabel: "Chinese (Simplified)", rtl: false },
  { code: "ar", label: "العربية", englishLabel: "Arabic", rtl: true },
  { code: "pt", label: "Português", englishLabel: "Portuguese", rtl: false },
  { code: "ja", label: "日本語", englishLabel: "Japanese", rtl: false },
  { code: "ru", label: "Русский", englishLabel: "Russian", rtl: false },
]

export type LanguageCode = (typeof supportedLanguages)[number]["code"]

export const defaultLanguage: LanguageCode = "en"

export function isRtl(code: string): boolean {
  return supportedLanguages.find((l) => l.code === code)?.rtl ?? false
}

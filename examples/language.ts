export type Language = "en" | "tr" | "ar"
export const languages: Record<Language, { name: string; dir: "ltr" | "rtl"; locale: string }> = {
  en: { name: "English", dir: "ltr", locale: "en-GB" },
  tr: { name: "Türkçe", dir: "ltr", locale: "tr-TR" },
  ar: { name: "العربية", dir: "rtl", locale: "ar-EG" },
}
/** Picks the text of a language, in the order English, Turkish, Arabic. */
export const speak = (language: Language) => (en: string, tr: string, ar: string) => ({ en, tr, ar })[language]

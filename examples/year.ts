import { addDays, countOf, weekdayOf } from "@/registry/sedef/lib/time"
import { type Language, speak } from "./language"
import { dice } from "./numbers"

/** The holidays of an office in Hamburg. */
export function holidays(language: Language) {
  const t = speak(language)
  return [
    { day: "2026-01-01", name: t("New Year", "Yılbaşı", "رأس السنة") },
    { day: "2026-04-03", name: t("Good Friday", "Kutsal Cuma", "الجمعة العظيمة") },
    { day: "2026-04-06", name: t("Easter Monday", "Paskalya Pazartesisi", "اثنين الفصح") },
    { day: "2026-05-01", name: t("Labour Day", "İşçi Bayramı", "عيد العمال") },
    { day: "2026-05-14", name: t("Ascension Day", "Göğe Yükseliş Günü", "عيد الصعود") },
    { day: "2026-05-25", name: t("Whit Monday", "Pantkot Pazartesisi", "اثنين العنصرة") },
    { day: "2026-10-03", name: t("Unity Day", "Birlik Günü", "يوم الوحدة") },
    { day: "2026-12-25", name: t("Christmas Day", "Noel", "عيد الميلاد") },
    { day: "2026-12-26", name: t("Second Day of Christmas", "Noel'in ikinci günü", "ثاني أيام الميلاد") },
  ]
}
const closed = new Set(holidays("en").map(({ day }) => day))
const roll = dice(17)
/** Invoices by day, up to today. Most of them come around the end of a month, and few in August. */
export const invoicesByDay: Record<string, number> = Object.fromEntries(
  Array.from({ length: 363 }, (_, at) => {
    const day = addDays("2026-01-01", at)
    const date = Number(day.slice(8))
    const isOff = closed.has(day) || [0, 6].includes(weekdayOf(countOf(day)))
    const end = date >= 27 ? 1.9 : date <= 3 ? 1.7 : date >= 14 && date <= 16 ? 1.3 : 0.8
    const season = day.slice(5, 7) === "08" ? 0.55 : day > "2026-12-07" ? 1.35 : 1
    const chance = 0.75 + roll() * 0.5
    return [day, Math.round(isOff ? 6 * chance * end : 118 * end * season * chance)]
  }),
)

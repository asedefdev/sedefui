"use client"

import * as React from "react"
import { DateRange, type DateRangeLabels, type DateRangeProps } from "@/registry/sedef/ui/date-range"
import { dateRangeLabels } from "../date-range"
import { languages, speak } from "../language"
import { InLanguage, languageOf } from "../in-language"

const quarters = ["الأول", "الثاني", "الثالث", "الرابع"]
const labels: Record<"en" | "tr" | "ar", DateRangeLabels> = {
  en: dateRangeLabels,
  tr: {
    range: (from, to) => `${from} ile ${to} arası`,
    days: (count) => `${count} gün`,
    lastDays: (count) => `Son ${count} gün`,
    thisMonth: "İçinde bulunduğumuz ay",
    quarter: (quarter, year) => `${year} mali yılı ${quarter}. çeyrek`,
    yearSoFar: (year) => `${year} mali yılı, bugüne kadar`,
    year: (year) => `${year} mali yılının tamamı`,
    choices: "Dönemler",
    earlier: "Önceki ay",
    later: "Sonraki ay",
    move: "Aralığın tamamını kaydır",
  },
  ar: {
    range: (from, to) => `من ${from} إلى ${to}`,
    days: (count) => `${count} يومًا`,
    lastDays: (count) => `آخر ${count} يومًا`,
    thisMonth: "هذا الشهر",
    quarter: (quarter, year) => `الربع ${quarters[quarter - 1]}، ${year}`,
    yearSoFar: (year) => `سنة ${year} حتى الآن`,
    year: (year) => `سنة ${year}`,
    choices: "الفترات",
    earlier: "الشهر السابق",
    later: "الشهر التالي",
    move: "حرّك الفترة كلها",
  },
}

function One({ language, value: start, ...props }: Partial<DateRangeProps> & { language: "en" | "tr" | "ar" }) {
  const [value, setValue] = React.useState(start!)
  return (
    <DateRange
      today="2026-12-28"
      locale={languages[language].locale}
      labels={labels[language]}
      {...props}
      value={value}
      onValueChange={setValue}
    />
  )
}

/** A quarter of a year that begins in April, one day, a range that ends today at the latest, and four years with a period of the app. */
export function DateRangeStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const language = languageOf(long, arabic)
  const say = speak(language)
  return (
    <InLanguage language={language}>
      <div className="flex max-w-3xl flex-col gap-14">
        <One language={language} yearStart={4} value={{ from: "2026-10-01", to: "2026-12-31" }} />
        <One language={language} value={{ from: "2026-12-16", to: "2026-12-16" }} />
        <One language={language} max="2026-12-28" min="2026-02-10" value={{ from: "2026-12-07", to: "2026-12-20" }} />
        <One
          language={language}
          firstDay={language === "ar" ? 6 : 0}
          value={{ from: "2021-03-01", to: "2024-11-30" }}
          choices={[
            {
              name: say("Summer sale", "Yaz indirimi kampanyası", "تخفيضات الصيف"),
              range: { from: "2026-07-03", to: "2026-08-16" },
            },
          ]}
        />
      </div>
    </InLanguage>
  )
}

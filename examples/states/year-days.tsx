"use client"

import * as React from "react"
import { type DayRange, YearDays } from "@/registry/sedef/ui/year-days"
import { InLanguage, languageOf } from "../in-language"
import { languages, speak } from "../language"
import { shortMoney } from "../numbers"
import { holidays, invoicesByDay } from "../year"
import { yearLabels } from "../year-days"

/** Money of a fiscal year, only half of it known. */
const paid = Object.fromEntries(
  Object.entries(invoicesByDay).map(([day, many]) => [day, Math.round(many * 740 * (day.endsWith("5") ? 2.4 : 1))]),
)

/** A month, the whole year of money that begins in April, on its way, and nothing yet. */
export function YearDaysStates({ long, arabic }: { long: boolean; arabic?: boolean }) {
  const language = languageOf(long, arabic)
  const t = speak(language)
  const { locale } = languages[language]
  const [days, setDays] = React.useState<DayRange | undefined>({ from: "2026-03-01", to: "2026-03-31" })
  const [other, setOther] = React.useState<DayRange>()
  const all = {
    label: t("Invoices that arrived", "Bütün şirketlere gelen faturalar", "الفواتير الواردة"),
    from: "2026-01",
    values: invoicesByDay,
    closed: holidays(language),
    firstDay: arabic ? 6 : 1,
    format: (value: number) => value.toLocaleString(locale),
    locale,
    labels: yearLabels(language),
  }
  return (
    <InLanguage language={language}>
      <YearDays {...all} value={days} onValueChange={setDays} />
      <YearDays
        {...all}
        label={t("Payments", "Ödemeler", "المدفوعات")}
        from="2026-04"
        values={paid}
        format={shortMoney(locale)}
        labels={{ ...all.labels, unit: undefined }}
        value={other}
        onValueChange={setOther}
      />
      <YearDays {...all} onValueChange={() => {}} pending />
      <YearDays {...all} values={{}} onValueChange={() => {}} />
    </InLanguage>
  )
}

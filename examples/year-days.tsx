"use client"

import * as React from "react"
import { type DayRange, YearDays, type YearDaysLabels } from "@/registry/sedef/ui/year-days"
import { type Language, speak } from "./language"
import { count } from "./numbers"
import { holidays, invoicesByDay } from "./year"

export function yearLabels(language: Language): YearDaysLabels {
  const t = speak(language)
  return {
    all: t("Year", "Yıl", "السنة"),
    unit: t("invoices", "fatura", "فاتورة"),
    take: (name) => t(`Take ${name}`, `${name} ayını al`, `اختر ${name}`),
    heaviest: ({ day, value }) =>
      t(
        `The heaviest day was ${day} with ${value}.`,
        `En yoğun gün ${day}: ${value}.`,
        `أثقل يوم كان ${day} بعدد ${value}.`,
      ),
    share: ({ share, times }) =>
      t(
        `${share} of the year, ${times} times an average working day`,
        `Yılın ${share} kadarı, ortalama bir iş gününün ${times} katı`,
        `${share} من السنة، ${times} أضعاف يوم عمل عادي`,
      ),
    off: t("Weekend or holiday", "Hafta sonu ya da tatil", "عطلة"),
    most: (many) => t(`${many} on one day`, `bir günde ${many}`, `${many} في يوم`),
  }
}

/** When invoices arrived. Press a day for its week, a name for its month, or pull the plate over as many days as you like. */
export function YearDaysExample() {
  const [days, setDays] = React.useState<DayRange | undefined>({ from: "2026-06-29", to: "2026-07-05" })
  return (
    <div className="w-full rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <YearDays
        label="Invoices that arrived"
        from="2026-01"
        values={invoicesByDay}
        closed={holidays("en")}
        format={count}
        locale="en-GB"
        labels={yearLabels("en")}
        value={days}
        onValueChange={setDays}
      />
    </div>
  )
}

"use client"

import * as React from "react"
import { DateRange, type DateRangeLabels, type DayRange } from "@/registry/sedef/ui/date-range"

export const dateRangeLabels: DateRangeLabels = {
  range: (from, to) => `${from} to ${to}`,
  days: (count, days) => `${count} ${days === 1 ? "day" : "days"}`,
  lastDays: (count) => `Last ${count} days`,
  thisMonth: "This month",
  quarter: (quarter, year) => `Q${quarter}, fiscal ${year}`,
  yearSoFar: (year) => `Fiscal ${year} so far`,
  year: (year) => `Fiscal ${year}`,
  choices: "Periods",
  earlier: "Earlier",
  later: "Later",
  move: "Move the whole range",
}

/** The fiscal year of this company begins in April. Take the range by its middle, or pull an end. */
export function DateRangeExample() {
  const [range, setRange] = React.useState<DayRange>({ from: "2026-10-01", to: "2026-12-31" })
  return (
    <div className="w-full max-w-3xl rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <DateRange
        value={range}
        onValueChange={setRange}
        today="2026-12-28"
        yearStart={4}
        locale="en-GB"
        labels={dateRangeLabels}
      />
    </div>
  )
}

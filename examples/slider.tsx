"use client"

import * as React from "react"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"
import { Slider, type SliderRange } from "@/registry/sedef/ui/slider"

const euro = new Intl.NumberFormat("en", { style: "currency", currency: "EUR", maximumFractionDigits: 0 })
const short = new Intl.NumberFormat("en", {
  style: "currency",
  currency: "EUR",
  notation: "compact",
  maximumFractionDigits: 1,
})
const whole = new Intl.NumberFormat("en")
const roles = [
  { value: 5000, label: "Clerk" },
  { value: 20000, label: "Manager" },
  { value: 40000, label: "Director" },
]

/** The invoices of a year, always the same ones. Most are small, a few are very large. */
const amounts = Array.from({ length: 4000 }, (_, index) => {
  const at = ((index * 7919) % 4000) / 4000
  const other = ((index * 104729) % 4001) / 4001
  return Math.round(1200 * 100 ** ((at + other + ((index * 31) % 97) / 97) / 3))
})
/** The scale is not even: a step is as large as the amount is, so the small ones have room, too. */
const amountAt = (place: number) => {
  if (place === 0) return 0
  const raw = 1200 * 100 ** (place / 100)
  const size = 10 ** Math.floor(Math.log10(raw) - 1)
  return Math.round(raw / size) * size
}
const bars = Array.from({ length: 50 }, (_, index) => {
  const [from, to] = [amountAt(index * 2), amountAt(index * 2 + 2)]
  return amounts.filter((one) => one >= from && one < to).length
})

/** Pull the limit and see how many invoices would wait. Take the range by an end or by its middle. */
export function SliderExample() {
  const [limit, setLimit] = React.useState(12500)
  const [range, setRange] = React.useState<SliderRange>([32, 70])
  const waiting = amounts.filter((one) => one > limit).length
  const [from, to] = [amountAt(range[0]), amountAt(range[1])]
  const inside = amounts.filter((one) => one >= from && one <= to)
  return (
    <div className="flex w-full max-w-2xl flex-col gap-10 rounded-3xl bg-card p-6 text-sm shadow-raised">
      <div>
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4">
          <span className="font-medium">An invoice needs a second person above</span>
          <RollingNumber className="text-muted-foreground">
            {`${whole.format(waiting)} invoices a year would wait`}
          </RollingNumber>
        </div>
        <Slider
          aria-label="Limit for a second person"
          value={limit}
          onValueChange={setLimit}
          max={50000}
          step={500}
          format={euro.format}
          marks={roles}
        />
      </div>
      <div>
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4">
          <RollingNumber className="text-lg font-medium tracking-tight">
            {`${euro.format(from)} to ${euro.format(to)}`}
          </RollingNumber>
          <RollingNumber className="text-muted-foreground">
            {`${whole.format(inside.length)} invoices, ${short.format(inside.reduce((sum, one) => sum + one, 0))}`}
          </RollingNumber>
        </div>
        <Slider
          aria-label="Amount"
          labels={{ from: "From", to: "To" }}
          value={range}
          onValueChange={setRange}
          format={(place) => euro.format(amountAt(place))}
          bars={bars}
        />
      </div>
    </div>
  )
}

"use client"

import * as React from "react"
import { SortList, type SortListLabels } from "@/registry/sedef/ui/sort-list"
import { count, euro } from "./invoices"

const money = (value: number) => value.toLocaleString("en-GB", euro)
const cash = 110000
const start = [
  { id: "a", name: "Nordwerk Metall", amount: 48210, note: "Stops deliveries after 14 days" },
  { id: "b", name: "Anadolu Lojistik", amount: 21400, note: "2% off until Wednesday" },
  { id: "c", name: "Rhein Chemie Handel", amount: 36950, note: "Due tomorrow" },
  { id: "d", name: "Marmara Seramik", amount: 12680, note: "Due on 4 January" },
  { id: "e", name: "Loire Emballages", amount: 7425, note: "Due on 9 January" },
  { id: "f", name: "Gulf Bearings", amount: 18300, note: "Due on 15 January" },
]
export const sortListLabels: SortListLabels = {
  row: (name, place, of) => `${name}, place ${place} of ${of}`,
  how: "Space lifts it, the arrow keys move it, Escape puts it back.",
  lifted: (name) => `${name} is lifted`,
  moved: (_, place, of) => `Place ${place} of ${of}`,
  placed: (name, place) => `${name} stays in place ${place}`,
  back: (name) => `${name} is back where it was`,
}

/** Pull a row, or lift it with Space. Where the money ends, the rows turn pale. */
export function SortListExample() {
  const [order, setOrder] = React.useState(start)
  let left = cash
  let limit = 0
  for (const one of order) {
    if (one.amount > left) break
    left -= one.amount
    limit++
  }
  return (
    <div className="flex w-full max-w-2xl flex-col gap-(--space-stack) rounded-3xl bg-card p-(--space-inset) text-sm shadow-raised">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 ps-12">
        <h3 className="font-medium">Who is paid first</h3>
        <p className="text-muted-foreground">{money(cash)} in the account</p>
      </div>
      <SortList
        label="Who is paid first"
        items={order.map(({ amount, ...one }) => ({ ...one, aside: money(amount) }))}
        onOrderChange={(ids) => setOrder(ids.map((id) => start.find((one) => one.id === id)!))}
        limit={limit}
        limitText={
          limit === order.length
            ? "The money is enough for all of them."
            : `The money is enough for the first ${count(limit)}. ${money(left)} is left, and ${order[limit]!.name} has to wait.`
        }
        locale="en-GB"
        labels={sortListLabels}
      />
    </div>
  )
}

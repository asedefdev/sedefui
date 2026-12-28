"use client"

import * as React from "react"
import { Button } from "@/registry/sedef/ui/button"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"

const euro = new Intl.NumberFormat("en", { style: "currency", currency: "EUR" })
const orders = [
  { net: 1240.5, items: 12, day: 14 },
  { net: 1318.2, items: 13, day: 14 },
  { net: 986.75, items: 9, day: 17 },
  { net: 12460, items: 118, day: 21 },
]

/** An amount, and numbers inside a sentence. */
export function RollingNumberExample() {
  const [at, setAt] = React.useState(0)
  const { net, items, day } = orders[at]!
  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-(--space-stack) rounded-2xl bg-card p-(--space-inset) shadow-raised">
      <p className="text-sm text-muted-foreground">Total of the order</p>
      <p role="status" className="flex flex-col gap-1">
        <RollingNumber className="text-3xl font-semibold tracking-tight">{euro.format(net * 1.2)}</RollingNumber>
        <RollingNumber className="text-sm text-muted-foreground">{`${items} items, due on ${day} January`}</RollingNumber>
      </p>
      <Button variant="secondary" onClick={() => setAt((at + 1) % orders.length)}>
        Next change
      </Button>
    </div>
  )
}

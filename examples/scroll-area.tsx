"use client"

import { Badge } from "@/registry/sedef/ui/badge"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"
import { ScrollArea } from "@/registry/sedef/ui/scroll-area"

const suppliers = ["Nordwerk Metall", "Loire Emballages", "Hansa Spedition", "Marmara Seramik", "Tamega Têxtil"]
const euro = new Intl.NumberFormat("en", { style: "currency", currency: "EUR", maximumFractionDigits: 0 })
const dayOf = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })
const monthOf = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })
const disputed = [23, 71, 88, 139]
const payments = Array.from({ length: 180 }, (_, index) => ({
  id: `PAY-${4180 - index}`,
  date: new Date(Date.UTC(2026, 11, 24 - Math.floor(index * 0.72))),
  supplier: suppliers[(index * 7 + Math.floor(index / 3)) % suppliers.length]!,
  amount: 640 + ((index * 7919) % 48000),
  isDisputed: disputed.includes(index),
}))
/** The height of a row, h-11. */
const row = 44

/** Scroll, and the bar says the month. The amber marks on it go to the disputed payments. */
export function ScrollAreaExample() {
  return (
    <div className="@container w-full max-w-xl rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <ScrollArea
        label="Payments"
        className="h-80 rounded-2xl bg-bed"
        place={(top) => monthOf.format(payments[Math.min(payments.length - 1, Math.round(top / row))]!.date)}
        marks={payments.flatMap((one, index) =>
          one.isDisputed
            ? [{ id: one.id, at: (index + 0.5) / payments.length, label: `${one.supplier}, disputed` }]
            : [],
        )}
      >
        <ul className="ps-4 pe-8 text-sm">
          {payments.map((one) => (
            <li key={one.id} className="flex h-11 items-center gap-3">
              <RollingNumber className="w-14 shrink-0 text-muted-foreground @max-[13rem]:hidden">
                {dayOf.format(one.date)}
              </RollingNumber>
              <span className="min-w-0 flex-1 truncate">{one.supplier}</span>
              {one.isDisputed && (
                <Badge variant="warning" bare className="text-xs @max-[13rem]:hidden">
                  Disputed
                </Badge>
              )}
              <RollingNumber>{euro.format(one.amount)}</RollingNumber>
            </li>
          ))}
        </ul>
      </ScrollArea>
    </div>
  )
}

"use client"

import * as React from "react"
import { cn } from "cn"
import { smoothText } from "@/registry/sedef/lib/motion"
import { Button } from "@/registry/sedef/ui/button"
import { HereAt, LookingOn, type PersonHere, useWriterAt, WhoIsHere } from "@/registry/sedef/ui/who-is-here"

const labels = {
  writing: (name: string) => `${name.split(" ")[0]} is writing`,
  more: (many: number) => `+${many}`,
}
const lena = { id: "lena", name: "Lena Vogt", letters: "LV" }
const omar = { id: "omar", name: "Omar Haddad", letters: "OH" }
const deniz = { id: "deniz", name: "Deniz Kaya", letters: "DK" }
const ledger = { id: "ledger", name: "Ledger", letters: "L", kind: "agent", tone: "lagoon", cut: 4 } as const
/** What a server would tell, one moment after the other. */
const moments: PersonHere[][] = [
  [{ ...lena, at: "terms", isWriting: true }, omar, { ...ledger, at: "account" }, deniz],
  [
    { ...lena, at: "limit" },
    omar,
    { ...ledger, at: "account", isWriting: true },
    { ...deniz, at: "contact", isWriting: true },
  ],
  [
    { ...lena, at: "limit", isWriting: true },
    { ...omar, at: "limit" },
    { ...ledger, at: "terms" },
    { ...deniz, at: "contact" },
  ],
]
const fields = [
  { id: "terms", name: "Terms", values: ["30 days", "45 days", "45 days"] },
  { id: "account", name: "Account", values: ["7300 Freight", "7300 Freight", "7100 Materials"] },
  { id: "limit", name: "Credit limit", values: ["€120,000", "€120,000", "€120,000"] },
  { id: "contact", name: "Contact", values: ["Selin Aras", "Selin Aras", "Mert Aras"] },
]

function Row({ id, name, value }: { id: string; name: string; value: string }) {
  const writer = useWriterAt(id)
  return (
    <div className="grid min-h-(--row-height) grid-cols-[5.5rem_minmax(0,1fr)_minmax(0,1fr)] items-center gap-3 px-3 max-sm:grid-cols-[4.75rem_auto_minmax(0,1fr)] @max-[13rem]:grid-cols-[auto_minmax(0,1fr)] @max-[13rem]:gap-y-0 @max-[13rem]:py-2 @max-[13rem]:*:first:col-span-full">
      <span className="text-muted-foreground">{name}</span>
      <span
        ref={smoothText}
        className={cn(
          "truncate font-medium tabular-nums transition-colors duration-200 motion-reduce:transition-none",
          writer && "text-muted-foreground",
        )}
      >
        {value}
      </span>
      <HereAt place={id} />
    </div>
  )
}

/** Press the button, and the others move on. Whoever changes a field stands beside it. */
export function WhoIsHereExample() {
  const [moment, setMoment] = React.useState(0)
  return (
    <WhoIsHere
      people={moments[moment]!}
      labels={labels}
      className="flex w-full max-w-xl flex-col gap-(--space-stack) rounded-3xl bg-card p-(--space-inset) text-sm shadow-raised"
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="truncate text-lg font-medium tracking-tight">Marmara Seramik</h3>
        <LookingOn />
      </div>
      <div className="@container rounded-2xl bg-bed p-(--plate-inset)">
        {fields.map(({ id, name, values }) => (
          <Row key={id} id={id} name={name} value={values[moment]!} />
        ))}
      </div>
      <Button variant="ghost" size="sm" className="self-start" onClick={() => setMoment((moment + 1) % moments.length)}>
        A moment later
      </Button>
    </WhoIsHere>
  )
}

"use client"

import * as React from "react"
import { Button } from "@/registry/sedef/ui/button"
import { Certainty, type CertaintyLevel } from "@/registry/sedef/ui/certainty"

interface Read {
  name: string
  value: string
  level: CertaintyLevel
  word: string
  reason: string
}
const fields: Read[] = [
  {
    name: "Supplier",
    value: "Hansa Spedition",
    level: "read",
    word: "in the document",
    reason: "Page 1, at the top. The tax number under it belongs to the same company in your books.",
  },
  {
    name: "To pay",
    value: "€9,310.00",
    level: "read",
    word: "in the document",
    reason: "Page 2, last line: “Total amount due 9,310.00 EUR”.",
  },
  {
    name: "Cost account",
    value: "7300 Freight",
    level: "guessed",
    word: "like the last 14",
    reason: "The paper names no account. The last 14 invoices of Hansa Spedition were all booked on 7300 Freight.",
  },
  {
    name: "Project",
    value: "Warehouse Porto",
    level: "unsure",
    word: "not sure",
    reason: "A note in handwriting says “Porto”. There are two projects with that name: the warehouse and the shop.",
  },
]

/** Point at a word to read the reason. Say that a value is right, and the mark turns round: a person has looked. */
export function CertaintyExample() {
  const [checked, setChecked] = React.useState<string[]>([])
  return (
    <div className="@container w-full max-w-xl rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <p className="text-lg font-medium tracking-tight">Ledger read this invoice</p>
      <dl className="mt-4 flex flex-col gap-3 text-sm">
        {fields.map(({ name, value, level, word, reason }) => {
          const isChecked = checked.includes(name)
          return (
            <div
              key={name}
              className="grid grid-cols-[7rem_minmax(0,1fr)] items-baseline gap-x-4 @md:grid-cols-[7rem_minmax(0,1fr)_9rem]"
            >
              <dt className="text-muted-foreground">{name}</dt>
              <dd className="text-base font-medium">{value}</dd>
              <dd className="@max-md:col-start-2">
                <Certainty
                  level={isChecked ? "checked" : level}
                  reason={isChecked ? `You said this morning that it is right. Before that: ${word}.` : reason}
                  action={
                    level !== "read" &&
                    !isChecked && (
                      <Button size="sm" variant="outline" onClick={() => setChecked([...checked, name])}>
                        It is right
                      </Button>
                    )
                  }
                >
                  {isChecked ? "checked by you" : word}
                </Certainty>
              </dd>
            </div>
          )
        })}
      </dl>
    </div>
  )
}

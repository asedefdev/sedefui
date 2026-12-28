"use client"

import { sayLength } from "@/registry/sedef/lib/time"
import { Field, FieldLabel } from "@/registry/sedef/ui/field"
import { TimeField } from "@/registry/sedef/ui/time-field"

const busy = [
  { start: "10:00", end: "12:00", label: "Price list" },
  { start: "13:30", end: "14:30", label: "Client call" },
]

export function TimeFieldExample() {
  return (
    <div className="flex w-full max-w-80 flex-col gap-(--space-stack)">
      <Field>
        <FieldLabel>Meeting with Mert</FieldLabel>
        <TimeField
          range
          locale="en-GB"
          startLabel="From"
          endLabel="To"
          busy={busy}
          statusLabel={(minutes, clash) =>
            clash ? `Busy: ${clash.label}, ${clash.range}` : `Free, ${sayLength(minutes, "en-GB")}`
          }
          defaultValue="14:30/15:15"
        />
      </Field>
      <Field>
        <FieldLabel>Send the summary at</FieldLabel>
        <TimeField locale="en-GB" start="06:00" end="22:00" defaultValue="09:00" />
      </Field>
    </div>
  )
}

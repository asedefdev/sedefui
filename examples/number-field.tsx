"use client"

import { Field, FieldDescription, FieldLabel } from "@/registry/sedef/ui/field"
import { NumberField } from "@/registry/sedef/ui/number-field"

const money = { style: "currency", currency: "EUR", maximumFractionDigits: 0 } as const

export function NumberFieldExample() {
  return (
    <div className="flex w-full max-w-72 flex-col gap-(--space-stack)">
      <Field>
        <FieldLabel>Ask me above</FieldLabel>
        <NumberField scale min={0} max={5000} step={50} stops={[1200]} locale="en" format={money} defaultValue={850} />
        <FieldDescription>The dot marks the usual limit.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Have it ready ahead by</FieldLabel>
        <NumberField
          locale="en"
          unit="days"
          min={1}
          max={30}
          defaultValue={3}
          decreaseLabel="Fewer days"
          increaseLabel="More days"
        />
      </Field>
    </div>
  )
}

"use client"

import { Field, FieldLabel } from "@/registry/sedef/ui/field"
import { MonthPicker } from "@/registry/sedef/ui/month-picker"

const year = { locale: "en-GB", previousLabel: "Previous year", nextLabel: "Next year" }

export function MonthPickerExample() {
  return (
    <div className="flex w-full max-w-72 flex-col gap-(--space-stack)">
      <Field>
        <FieldLabel>Period of the report</FieldLabel>
        <MonthPicker
          {...year}
          range
          quarterLabel={(quarter) => `Q${quarter}`}
          placeholder="Pick the months"
          defaultValue="2026-10/2026-12"
        />
      </Field>
      <Field>
        <FieldLabel>First bill</FieldLabel>
        <MonthPicker {...year} placeholder="Pick a month" clearLabel="Clear" />
      </Field>
    </div>
  )
}

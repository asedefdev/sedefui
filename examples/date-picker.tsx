"use client"

import { enGB } from "react-day-picker/locale"
import { DatePicker } from "@/registry/sedef/ui/date-picker"
import { Field, FieldLabel } from "@/registry/sedef/ui/field"

export function DatePickerExample() {
  return (
    <Field className="max-w-60">
      <FieldLabel>Publish date</FieldLabel>
      <DatePicker
        locale={enGB}
        placeholder="Pick a day"
        clearLabel="Clear"
        defaultValue="2027-01-14"
        min="2027-01-04"
        shortcuts={[
          { label: "Tomorrow", value: "2027-01-05" },
          { label: "Monday", value: "2027-01-11" },
          { label: "Month end", value: "2027-01-29" },
        ]}
      />
    </Field>
  )
}

"use client"

import * as React from "react"
import { Field, FieldLabel } from "@/registry/sedef/ui/field"
import { FormNeed, SectionedForm, type SectionedFormLabels } from "@/registry/sedef/ui/form-section"
import { Input } from "@/registry/sedef/ui/input"

const plural = (value: number, one: string) => `${value} ${value === 1 ? one : `${one}s`}`
export const labels: SectionedFormLabels = {
  sections: "Sections",
  complete: "complete",
  missing: (fields, sections) => `${plural(fields, "field")} missing in ${plural(sections, "section")}`,
  ready: "Nothing is missing",
  next: "Next missing one",
  save: "Send it in",
  saved: "Sent",
  after: "Sent. Lena Vogt looks at it first.",
}

interface Entry {
  name: string
  label: string
  value?: string
  optional?: boolean
  wide?: boolean
  placeholder?: string
}
const parts: { id: string; name: string; text: string; fields: Entry[] }[] = [
  {
    id: "who",
    name: "Company",
    text: "As it stands in the trade register.",
    fields: [
      { name: "name", label: "Name", value: "Rhein Technik GmbH", wide: true },
      { name: "tax", label: "Tax number", placeholder: "DE123456789" },
      { name: "since", label: "Founded", value: "1998", optional: true },
    ],
  },
  {
    id: "where",
    name: "Address",
    text: "Where the orders go.",
    fields: [
      { name: "street", label: "Street", value: "Hafenstraße 12" },
      { name: "city", label: "City", value: "Duisburg" },
      { name: "contact", label: "Who answers", placeholder: "First and last name" },
      { name: "phone", label: "Phone", optional: true },
    ],
  },
  {
    id: "money",
    name: "Payment",
    text: "Nothing is paid before somebody has called the bank.",
    fields: [
      { name: "iban", label: "IBAN", placeholder: "DE00 0000 0000 0000 0000 00", wide: true },
      { name: "terms", label: "Terms", value: "30 days" },
      { name: "currency", label: "Currency", value: "EUR" },
    ],
  },
  {
    id: "why",
    name: "Reason",
    text: "It is read by those who approve it.",
    fields: [{ name: "reason", label: "Why a new supplier?", placeholder: "One sentence is enough", wide: true }],
  },
]

/** Press "Next missing one", or send it in at once. Whatever is missing comes to you. */
export function FormSectionExample() {
  const [state, setState] = React.useState<"open" | "saving" | "saved">("open")
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  return (
    <div className="w-full max-w-4xl rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <SectionedForm
        label="New supplier"
        locale="en-GB"
        labels={labels}
        state={state}
        onChange={() => setState("open")}
        onSave={() => {
          setState("saving")
          timer.current = setTimeout(() => setState("saved"), 900)
        }}
        sections={parts.map(({ fields, ...part }) => ({
          ...part,
          children: fields.map(({ name, label, value, optional, wide, placeholder }) => (
            <Field key={name} className={wide ? "col-span-full" : undefined}>
              <FieldLabel>
                {label} <FormNeed name={name} optional="if you like" missing="is missing" />
              </FieldLabel>
              <Input name={name} required={!optional} defaultValue={value} placeholder={placeholder} />
            </Field>
          )),
        }))}
      />
    </div>
  )
}

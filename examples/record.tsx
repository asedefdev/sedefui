"use client"

import * as React from "react"
import { type RecordField, RecordFields, type RecordLabels } from "@/registry/sedef/ui/record"

export const recordLabels: RecordLabels = {
  empty: (count) => `${count} empty`,
  full: "Every field is filled",
  hint: "Write here",
  source: (name) => `from ${name}`,
}
const start: RecordField[] = [
  {
    id: "name",
    name: "Name",
    value: "Marmara Seramik Sanayi ve Ticaret A.Ş.",
    by: "Lena Vogt, 12 Dec",
    wide: true,
  },
  { id: "tax", name: "Tax number", value: "6130458822", source: "the tax office" },
  { id: "terms", name: "Payment terms", value: "30 days", by: "Deniz Kaya, 3 Nov" },
  { id: "limit", name: "Credit limit", value: "€120,000", by: "Omar Haddad, 18 Oct" },
  { id: "contact", name: "Contact", value: "Selin Aras", by: "Ledger, from an e-mail", agent: true },
  { id: "fax", name: "Fax", value: "" },
  { id: "site", name: "Website", value: "" },
  { id: "note", name: "Note", value: "", long: true },
]

/** Click a value and write. Enter saves it. */
export function RecordExample() {
  const [fields, setFields] = React.useState(start)
  return (
    <div className="w-full max-w-2xl rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <RecordFields
        label="Marmara Seramik"
        fields={fields}
        onSave={(id, value) =>
          setFields((old) =>
            old.map((one) => (one.id === id ? { ...one, value, by: "You, just now", agent: false } : one)),
          )
        }
        locale="en-GB"
        labels={recordLabels}
      />
    </div>
  )
}

"use client"

import * as React from "react"
import { Export, type ExportChoice, type ExportColumn, type ExportLabels } from "@/registry/sedef/ui/export"

export const exportLabels: ExportLabels = {
  rows: "Which rows",
  columns: (count, columns) => `${count} ${columns === 1 ? "column" : "columns"}`,
  secret: (names, count) => `${names} ${count === 1 ? "is" : "are"} private.`,
  noSecret: "Nothing in it is private.",
  secrets: "What to do with private columns",
  cover: "Cover",
  show: "As they are",
  format: "Format",
  action: (rows) => `Export ${rows} rows`,
  again: "Export again",
  progress: "Export",
  count: (done, total) => `${done} of ${total} invoices`,
  waiting: (total) => `${total} invoices`,
}
const scopes = [
  { id: "chosen", name: "chosen", rows: 12 },
  { id: "view", name: "in this view", rows: 3118 },
  { id: "all", name: "all there are", rows: 100000 },
]
const columns: ExportColumn[] = [
  { id: "id", name: "Invoice" },
  { id: "supplier", name: "Supplier" },
  { id: "country", name: "Country" },
  { id: "amount", name: "Amount" },
  { id: "due", name: "Due" },
  { id: "state", name: "State" },
  { id: "iban", name: "IBAN", secret: "A bank account" },
  { id: "contact", name: "Contact", secret: "Names a person" },
]
const formats = [
  { id: "xlsx", name: "Excel" },
  { id: "csv", name: "CSV" },
]

/** Choose what goes along, and send it. Here the file is made up. */
export function ExportExample() {
  const [value, setValue] = React.useState<ExportChoice>({
    scope: "view",
    columns: columns.map(({ id }) => id),
    covered: true,
    format: "xlsx",
  })
  const [done, setDone] = React.useState<number>()
  const rows = scopes.find(({ id }) => id === value.scope)!.rows
  React.useEffect(() => {
    if (done === undefined || done >= rows) return
    const timer = setTimeout(() => setDone(Math.min(rows, done + Math.ceil(rows / 9))), 300)
    return () => clearTimeout(timer)
  }, [done, rows])
  const size = Math.max(0.1, (rows * value.columns.length * 14) / 1e6).toLocaleString("en-GB", {
    maximumFractionDigits: 1,
  })
  return (
    <div className="w-full max-w-xl rounded-3xl bg-card p-(--space-inset) shadow-raised">
      <Export
        scopes={scopes}
        columns={columns}
        formats={formats}
        value={value}
        onValueChange={(next) => {
          setValue(next)
          setDone(undefined)
        }}
        onExport={() => setDone(0)}
        done={done}
        note={
          done !== undefined && done >= rows
            ? `invoices.${value.format} is ready. It stays for 30 days.`
            : `About ${size} MB. It is written down that you took it.`
        }
        locale="en-GB"
        labels={exportLabels}
      />
    </div>
  )
}

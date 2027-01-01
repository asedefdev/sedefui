import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "paste-table",
  title: "Paste Table",
  kind: "component",
  group: "Data",
  version: "0.1.1",
  tier: "pro",
  summary:
    "Cells from a spreadsheet are pasted into a table that people go on working in, with the keys they know. A cell that cannot be read says why, on itself, and offers what was probably meant.",
  keywords: [
    "spreadsheet",
    "editable table",
    "excel paste",
    "grid",
    "bulk entry",
    "clipboard",
    "editable grid",
    "cells",
    "tsv",
  ],
  useWhen: [
    "People have rows in a spreadsheet or a mail, and need them in the app without a file.",
    "Many short rows with the same few columns are typed one after the other.",
  ],
  avoidWhen: [
    { when: "Records are read, sorted and chosen.", use: "Data Table." },
    { when: "There are thousands of rows, or the columns have other names.", use: "File Upload, then Column Match." },
    { when: "One record has many different fields.", use: "Form Section with Fields." },
  ],
  parts: [
    {
      name: "PasteTable",
      description:
        "The table, and below it the number of rows, a way to the next cell that cannot be read, and a way back. value holds the cells as they were typed. children is the button that takes the rows. unreadCells, exported beside it, gives every cell that cannot be read, from the first to the last. Keep the button closed while there are any, and say why.",
    },
  ],
  variants: [
    {
      prop: "columns[].read",
      value: "{ text }",
      meaning:
        "How the cell is shown once it is understood, such as a price with its currency. What was typed stays in value.",
    },
    {
      prop: "columns[].read",
      value: "{ why, fix }",
      meaning:
        "The cell cannot be read. why is one short sentence, and fix is what was probably meant. A person takes it with one click.",
    },
    { prop: "columns[].align", value: "end", meaning: "For numbers." },
    { prop: "empty", value: "content", meaning: "Stands beside the button that pastes, such as a link to a template." },
  ],
  accessibility: [
    "It is a grid. The arrow keys move, Shift makes the choice longer, Enter or typing opens a cell, and Command or Control with Z goes back.",
    "Tab leaves the table. Inside an open cell it goes to the next one.",
    "A cell that cannot be read is marked as invalid, and its reason is read with it.",
    "The corner that fills cells is only for a mouse. Copy and paste do the same with the keyboard.",
    "On a touch screen the first tap chooses a cell and the second opens it. A button pastes.",
  ],
  examples: [
    {
      title: "The lines of an order",
      kind: "good",
      code: `import * as React from "react"
import { Blocked, BlockedReason } from "@/components/ui/blocked"
import { Button } from "@/components/ui/button"
import { PasteTable, unreadCells, type PasteColumn, type PasteTableLabels } from "@/components/ui/paste-table"

const labels: PasteTableLabels = {
  title: "Order lines", hint: "Paste here", paste: "Paste", rows: (count) => \`\${count} rows\`, wrong: (count) => \`\${count} to look at\`, cut: (count) => \`\${count} columns did not fit\`, fix: (text) => \`Make it \${text}\`, fill: "Pull down to fill", undo: "Undo",
}
const columns: PasteColumn[] = [
  { id: "product", title: "Product", share: 2 },
  { id: "quantity", title: "Quantity", align: "end", read: (raw) => (/^\\d+$/.test(raw) ? { text: Number(raw).toLocaleString("en-GB") } : { why: "This is not a number", fix: /\\d/.test(raw) ? raw.replace(/\\D/g, "") : undefined }) },
]

export function OrderLines({ onAdd }: { onAdd: (rows: string[][]) => void }) {
  const [rows, setRows] = React.useState<string[][]>([])
  return (
    <PasteTable columns={columns} value={rows} onValueChange={setRows} locale="en-GB" labels={labels}>
      <Blocked when={rows.length === 0 || unreadCells(columns, rows).length > 0} render={<Button onClick={() => onAdd(rows)}>Add to the order</Button>}><BlockedReason>Every row needs a quantity that can be read.</BlockedReason></Blocked>
    </PasteTable>
  )
}`,
    },
    {
      title: "Lines like in a spreadsheet",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { PasteTable, type PasteColumn, type PasteTableLabels } from "@/components/ui/paste-table"

export function OrderLines({ columns, labels }: { columns: PasteColumn[]; labels: PasteTableLabels }) {
  return <PasteTable className="border-[#d4d4d8] text-[13px]" columns={columns} value={[]} onValueChange={() => {}} locale="en-GB" labels={labels} />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "button", "rolling-number"],
  lib: ["cells", "pull"],
  screen: {
    unavailable:
      "It needs functions that read the cells, and somebody who pastes. An agent can fill value through the app, and people see what cannot be read.",
  },
  changelog: [
    {
      version: "0.1.1",
      notes: "On a phone with much larger text, its buttons go on in a second line instead of reaching past the edge.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "export",
  title: "Export",
  kind: "component",
  group: "Data",
  version: "0.1.3",
  tier: "free",
  summary: "Says what leaves the house before it does: how many rows, which columns, and what in them is private.",
  keywords: [
    "download data",
    "csv",
    "excel",
    "export dialog",
    "data export",
    "personal data",
    "mask",
    "anonymize",
    "gdpr",
  ],
  useWhen: [
    "People take rows out of the app into a file.",
    "Some columns name a person or hold a bank account, and that should not leave by accident.",
  ],
  avoidWhen: [
    { when: "Somebody gets to see the page itself.", use: "Share." },
    { when: "Rows come in.", use: "File Upload, then Column Match and Row Check." },
    { when: "A single paper is downloaded.", use: "A Button." },
  ],
  parts: [
    {
      name: "Export",
      description:
        "The rows, the columns, the private ones, the format and the button. value holds the whole choice. The app writes the file and tells with done how many rows have left. Put it on a card or into a Dialog.",
    },
  ],
  variants: [
    {
      prop: "columns[].secret",
      value: "text",
      meaning: "What makes it private. The sentence names it, and it leaves covered unless a person decides otherwise.",
    },
    { prop: "value.covered", value: "true", meaning: "Start with it. The app covers the values on the server." },
    { prop: "done", value: "left out", meaning: "Nothing has left yet. Leave it out again when the choice changes." },
    { prop: "done", value: "number", meaning: "So many rows have left. The choice rests until all of them have." },
  ],
  accessibility: [
    "The rows are a radio group: the arrow keys choose. A choice without any row is skipped.",
    "Why a column is private is part of the name of its checkbox, not only a small lock.",
    "The sentence about private columns is read out when it changes.",
    "Say in note what is written down about it, and for how long the file stays.",
    "Check on the server what this person may take out. The list only helps to choose.",
  ],
  examples: [
    {
      title: "Invoices into a spreadsheet",
      kind: "good",
      code: `import * as React from "react"
import { Export, type ExportChoice, type ExportLabels } from "@/components/ui/export"

const labels: ExportLabels = {
  rows: "Which rows", columns: (count) => \`\${count} columns\`, secret: (names, count) => \`\${names} \${count === 1 ? "is" : "are"} private.\`, noSecret: "Nothing in it is private.",
  secrets: "What to do with private columns", cover: "Cover", show: "As they are", format: "Format", action: (rows) => \`Export \${rows} rows\`, again: "Export again",
  progress: "Export", count: (done, total) => \`\${done} of \${total} invoices\`, waiting: (total) => \`\${total} invoices\`,
}
const scopes = [{ id: "view", name: "in this view", rows: 3118 }, { id: "all", name: "all there are", rows: 100000 }]
const columns = [{ id: "supplier", name: "Supplier" }, { id: "amount", name: "Amount" }, { id: "iban", name: "IBAN", secret: "A bank account" }]
const formats = [{ id: "xlsx", name: "Excel" }, { id: "csv", name: "CSV" }]

export function InvoicesOut({ done, send }: { done?: number; send: (choice: ExportChoice) => void }) {
  const [choice, setChoice] = React.useState<ExportChoice>({ scope: "view", columns: columns.map(({ id }) => id), covered: true, format: "xlsx" })
  return (
    <Export
      scopes={scopes} columns={columns} formats={formats} value={choice} onValueChange={setChoice} onExport={send} done={done}
      note="It is written down who took what. The file stays for 30 days." locale="en-GB" labels={labels}
    />
  )
}`,
    },
    {
      title: "Two main buttons",
      kind: "bad",
      violates: "single-primary",
      code: `import { Button } from "@/components/ui/button"
import { Export, type ExportProps } from "@/components/ui/export"

export function InvoicesOut({ mail, print, ...props }: ExportProps & { mail: () => void; print: () => void }) {
  return (
    <section>
      <Export {...props} />
      <Button onClick={mail}>Send by e-mail</Button>
      <Button onClick={print}>Print</Button>
    </section>
  )
}`,
    },
  ],
  checks: ["single-primary"],
  dependencies: ["cn"],
  registryDependencies: ["button", "checkbox", "progress", "rolling-number", "segmented-control", "theme"],
  lib: ["plate", "rove"],
  screen: {
    unavailable: "Only a person decides what leaves the house. An agent can open the screen where that is done.",
  },
  changelog: [
    {
      version: "0.1.3",
      notes:
        "With very large text on a phone, the columns to choose from stand in one list, and their names can be read.",
    },

    { version: "0.1.2", notes: "On a phone with much larger text, its buttons stay on the screen." },
    {
      version: "0.1.1",
      notes: "What stands in it for screen readers only no longer makes the area around it scroll as well.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

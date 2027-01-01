import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "line-items",
  title: "Line Items",
  kind: "component",
  group: "Data",
  version: "0.1.2",
  tier: "free",
  summary:
    "The lines of an invoice or an offer, written in their place. An empty one always waits at the end, and the sums roll while somebody types.",
  keywords: [
    "invoice lines",
    "order lines",
    "quote",
    "offer",
    "purchase order",
    "invoice editor",
    "invoice table",
    "vat",
    "tax",
    "discount",
    "subtotal",
    "editable rows",
  ],
  useWhen: [
    "Somebody writes an invoice, an offer or an order line by line, and wants to see what it comes to.",
    "Lines are pasted from a spreadsheet, or an agent has read them in a document.",
  ],
  avoidWhen: [
    { when: "There are thousands of rows, or columns of the app's own.", use: "Grid." },
    { when: "There is one amount.", use: "Money Field." },
    { when: "One amount is shared out over several places.", use: "Split Amount." },
    { when: "The rows are only read, sorted and filtered.", use: "Data Table." },
  ],
  parts: [
    {
      name: "LineItems",
      description:
        "The lines of an invoice or an offer, written in their place. An empty one always waits at the end, and the sums roll while somebody types. What an agent has read stands apart until a person has taken it in. Prices are whole numbers of the smallest unit of the currency: 1240 is €12.40, the same as in Price Steps. Work out sums on the server with sumLines from lib/line-sums, so that both say the same.",
    },
  ],
  variants: [
    {
      prop: "taxes",
      value: '[{ id: "full", name: "20%", rate: 20 }]',
      meaning:
        "Those a line can have. Each has its own line in the sums. While all lines have the same one, only the sums say it. The column comes with the first line that has another, or when somebody asks for it.",
    },
    { prop: "hasDiscounts", value: "true", meaning: "Adds a column for a discount in percent." },
    {
      prop: "found",
      value: '{ by: "Ledger", from: "offer.pdf", lines }',
      meaning:
        "What an agent has read. It counts for nothing until a person has taken it in. A line with a doubt is taken in by itself, never with the others.",
    },
    { prop: "disabled", value: "true", meaning: "The lines can only be read, and none waits at the end." },
  ],
  accessibility: [
    "Tab goes from field to field and on to the next line. Enter goes down, back to the column in which the line was begun. The arrow keys go to the next field at the edge of a text. Escape brings a value back. What cannot be a price or a discount stays in its field, is marked, and changes nothing.",
    "Alt and an arrow key move a line, Control and Enter put an empty one below it, and Control, Shift and Backspace remove it. Say so in labels.how.",
    "Every field is named with its column and its line. labels.cell writes that name.",
    "While all lines have the same tax, a button below them opens its column and goes to the line somebody was in last.",
    "What came of a paste, and a line that was removed, are read out.",
    "A doubt of the agent is a sentence, not only a color.",
  ],
  examples: [
    {
      title: "The lines of an invoice",
      kind: "good",
      code: `import * as React from "react"
import { type LineItem, LineItems, type LineItemsLabels } from "@/components/ui/line-items"

const taxes = [
  { id: "full", name: "20%", rate: 20 },
  { id: "low", name: "10%", rate: 10 },
]

export function InvoiceLines({ start, labels }: { start: LineItem[]; labels: LineItemsLabels }) {
  const [lines, setLines] = React.useState(start)
  return (
    <LineItems
      label="Lines of the invoice"
      value={lines}
      onValueChange={setLines}
      taxes={taxes}
      currency="EUR"
      locale="en-GB"
      labels={labels}
    />
  )
}`,
    },
    {
      title: "A raw button that adds a line, though one always waits",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { LineItems, type LineItemsProps } from "@/components/ui/line-items"

export function InvoiceLines({ add, ...props }: LineItemsProps & { add: () => void }) {
  return (
    <div>
      <LineItems {...props} />
      <button onClick={add}>Add a line</button>
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["button", "dropdown-menu", "rolling-number", "theme", "unfold"],
  lib: ["cells", "line-sums", "masks", "money", "next-id", "plate", "reorder", "typed-value"],
  screen: { unavailable: "What a person writes here is owed. An agent puts what it has read into found." },
  changelog: [
    {
      version: "0.1.2",
      notes: "On a phone with much larger text, its buttons go on in a second line instead of reaching past the edge.",
    },
    { version: "0.1.1", notes: "Compiles with the settings of a new Next.js project, which ask for ES2017." },
    { version: "0.1.0", notes: "First version." },
  ],
})

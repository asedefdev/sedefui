import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "table",
  title: "Table",
  kind: "component",
  group: "Display",
  version: "0.1.0",
  tier: "free",
  summary: "Compares records in rows and columns.",
  keywords: ["simple table", "rows", "columns", "list view", "spreadsheet"],
  useWhen: ["The user compares the same few facts about many records.", "Numbers need to line up."],
  avoidWhen: [
    { when: "People sort, page or select the records.", use: "Data Table." },
    { when: "Each record has one or two facts.", use: "A list." },
    { when: "It only arranges a layout.", use: "CSS grid or flex." },
    { when: "There are no records yet.", use: "Empty." },
  ],
  parts: [
    {
      name: "Table",
      description:
        'The table. It scrolls sideways by itself when it is too wide. Sorted rows slide to their new place. Pass reorder="fade" when the table has pages.',
    },
    { name: "TableHeader", description: "Holds the row of column names." },
    { name: "TableBody", description: "Holds the records." },
    { name: "TableFooter", description: "Holds totals." },
    { name: "TableRow", description: "One record. selected colors it." },
    {
      name: "TableHead",
      description:
        'The name of a column. Pass scope="row" for the name of a record. numeric aligns it with its numbers.',
    },
    { name: "TableCell", description: "One fact. Pass numeric for amounts and counts." },
    {
      name: "TableCaption",
      description: 'Names the table. Use className="sr-only" when a heading above it does that already.',
    },
  ],
  variants: [],
  accessibility: [
    "Name every table with TableCaption, or with aria-label.",
    "Write a status as text in a Badge. Color alone is not enough.",
    "For selectable rows, put a Checkbox with an aria-label in each row. selected only colors the row.",
    "Rows follow the density around them: 24 pixels in dense, 28 in compact, 34 in cozy, 44 in standard, 56 in comfortable.",
  ],
  examples: [
    {
      title: "Invoices",
      kind: "good",
      code: `import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

type Invoice = { id: string; customer: string; paid: boolean; amount: string }

export function Invoices({ invoices }: { invoices: Invoice[] }) {
  return (
    <Table>
      <TableCaption>Invoices of December</TableCaption>
      <TableHeader>
        <TableRow><TableHead>Customer</TableHead><TableHead>Status</TableHead><TableHead numeric>Amount</TableHead></TableRow>
      </TableHeader>
      <TableBody>
        {invoices.map((invoice) => (
          <TableRow key={invoice.id}>
            <TableCell>{invoice.customer}</TableCell>
            <TableCell><Badge variant={invoice.paid ? "success" : "warning"}>{invoice.paid ? "Paid" : "Open"}</Badge></TableCell>
            <TableCell numeric>{invoice.amount}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}`,
    },
    {
      title: "Palette color for a status",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table"

export function Invoices() {
  return (
    <Table aria-label="Invoices">
      <TableBody><TableRow><TableCell className="text-green-600">Paid</TableCell></TableRow></TableBody>
    </Table>
  )
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme"],
  screen: { unavailable: "Records come from a source, through Data Table." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

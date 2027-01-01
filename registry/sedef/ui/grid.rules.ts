import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "grid",
  title: "Grid",
  kind: "component",
  group: "Data",
  version: "0.1.2",
  tier: "pro",
  summary:
    "Any number of rows to work in. What is chosen is one plate: it is pulled larger, and its corner fills. What an agent wrote stands apart until a person has looked.",
  keywords: [
    "spreadsheet",
    "data grid",
    "editable table",
    "inline editing",
    "virtual scrolling",
    "large table",
    "excel",
    "copy and paste cells",
    "fill handle",
    "bulk edit",
  ],
  useWhen: [
    "People work through thousands of rows and write in the cells, as they do in a spreadsheet.",
    "An agent fills in cells, and a person has to look at each of them.",
  ],
  avoidWhen: [
    { when: "Records are found, sorted and chosen, but not written in.", use: "Data Table." },
    { when: "A few rows come in from a spreadsheet.", use: "Paste Table." },
    { when: "One record has many fields.", use: "Record." },
    { when: "There are a few rows to read.", use: "Table." },
  ],
  parts: [
    {
      name: "Grid",
      description:
        "The cells and one line below that says what is chosen and what waits. It draws only the rows in sight and asks read for their values. onChange gets all cells of one step at once.",
    },
    {
      name: "useGridEdits",
      description:
        "Keeps what was written, the notes of the agent and the last 50 steps for undo. Spread what it returns into Grid. Leave it out if your app keeps these itself.",
    },
  ],
  variants: [
    { prop: "columns[].fixed", value: "true", meaning: "Cannot be written in, such as the number of an invoice." },
    { prop: "columns[].numeric", value: "true", meaning: "Its values stand at the end and add up." },
    {
      prop: "notes",
      value: "cells",
      meaning: "An agent wrote them. They are marked, and wait until somebody keeps or clears them.",
    },
    {
      prop: "read",
      value: "returns undefined",
      meaning: "The row is on its way. onRowsShown says which ones to fetch.",
    },
    {
      prop: "onWidthsChange",
      value: "function",
      meaning:
        "People can pull the edge of a column, or press it twice to fit what is in sight. Keep what it gives you, and hand it back as widths.",
    },
    { prop: "height", value: "number", meaning: "How tall it is, in pixels. The rows scroll inside." },
  ],
  accessibility: [
    "It is one stop for Tab. The arrow keys move the plate, Shift pulls it, Control goes to the end.",
    "Typing or Enter writes, Escape gives it up, Delete empties, Control and D fills down, Control and Z undoes.",
    "Control and Space takes the column, Shift and Space the row, Control and A everything.",
    "Alt and the arrow keys make the column of the plate wider or narrower, and the new width is said.",
    "A cell that an agent wrote says so to screen readers, not only by its mark.",
    "More than 100,000 cells are not changed at once. The line below says so, and nothing is cut off in silence.",
    "On a touch screen a tap chooses a cell and a second one writes in it.",
  ],
  examples: [
    {
      title: "Invoices that an agent has filled in",
      kind: "good",
      code: `import { Grid, useGridEdits, type GridColumn, type GridLabels, type GridNote } from "@/components/ui/grid"

const columns: GridColumn[] = [
  { id: "id", name: "Invoice", width: 120, fixed: true },
  { id: "supplier", name: "Supplier", width: 200 },
  { id: "amount", name: "Amount", width: 130, numeric: true },
]
const labels: GridLabels = {
  rows: "Row", cells: (count) => \`\${count} cells\`, sum: (sum, average) => \`Sum \${sum}, average \${average}\`, place: (column, row) => \`\${column}, row \${row}\`,
  waiting: (count) => \`\${count} cells by an agent wait for you\`, none: "Every cell has been looked at", next: "Go to the next",
  written: (count, by, from) => \`\${count} by \${by}\${from ? \`, from \${from}\` : ""}\`, unseen: (by) => \`written by \${by}, not looked at yet\`,
  keep: "Keep", clear: "Clear", undo: "Undo", empty: "No invoices yet", tooMany: (limit) => \`Choose at most \${limit} cells for this\`, loading: "Some of these rows are on their way",
  skipped: (count) => \`\${count} cells were left out. They are read only, or past the end.\`,
}

export function InvoiceGrid({ rows, read, notes }: { rows: number; read: (row: number, column: string) => string | undefined; notes: GridNote[] }) {
  const edits = useGridEdits({ read, notes })
  return <Grid label="Invoices" rows={rows} columns={columns} locale="en-GB" labels={labels} {...edits} />
}`,
    },
    {
      title: "A raw button that saves",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { Grid, type GridProps } from "@/components/ui/grid"

export function InvoiceGrid({ save, ...props }: GridProps & { save: () => void }) {
  return (
    <div>
      <Grid {...props} />
      <button onClick={save}>Save</button>
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["button", "rolling-number", "theme"],
  lib: ["cells", "pull", "use-size"],
  screen: {
    unavailable: "An agent does not draw it. It writes into the cells of one that is open, and leaves a note for each.",
  },
  changelog: [
    {
      version: "0.1.2",
      notes: "On a phone with much larger text, its buttons go on in a second line instead of reaching past the edge.",
    },
    {
      version: "0.1.1",
      notes:
        "People can pull a column wider or narrower, by the edge of its heading or with Alt and the arrow keys. The app gets the widths through onWidthsChange and hands them back as widths.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

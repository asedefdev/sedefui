import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "column-match",
  title: "Column Match",
  kind: "component",
  group: "Input",
  version: "0.1.0",
  tier: "pro",
  summary:
    "The columns of a file with their first cells, each under the name of what is in it. A name is pulled to its column, and the cells below are read anew at once.",
  keywords: [
    "column mapping",
    "csv import",
    "excel",
    "spreadsheet",
    "map columns",
    "import wizard",
    "header",
    "field mapping",
    "xlsx",
  ],
  useWhen: [
    "A file comes with its own column names, and the app has to know which column is what.",
    "People must see how their cells are read before anything is taken in: the price as a price, the date as a date.",
  ],
  avoidWhen: [
    { when: "The file always has the same columns.", use: "File Upload alone." },
    { when: "The columns are known, and single rows are unclear.", use: "Row Check." },
    { when: "People copy a few rows from a sheet or a mail.", use: "Paste Table, whose columns are fixed." },
  ],
  parts: [
    {
      name: "ColumnMatch",
      description:
        "The names without a column, and below them the columns. value holds the id of a field for the id of a column. Put the name of the file above it and the button that goes on below it. matchProblems, exported beside it, tells which required fields have no column, and which columns cannot be read as what they are called. Keep the button closed while there are any, and say why.",
    },
  ],
  variants: [
    {
      prop: "show",
      value: "read",
      meaning: "The cells as the app understands them. This is what people should see first.",
    },
    { prop: "show", value: "file", meaning: "The cells as they stand in the file." },
    {
      prop: "fields[].read",
      value: "a function",
      meaning:
        "Turns a cell into the text that is shown, or returns undefined when it cannot be read as this. Then the cell is marked, and wrong says why.",
    },
    {
      prop: "columns[].ask",
      value: "text",
      meaning: "Stands in the place of the name while an agent asks what is in the column, such as Price?",
    },
  ],
  accessibility: [
    "Every name and every column heading is a button that opens a list with the same choices. Nobody has to pull.",
    "On a touch screen a tap opens the list, and a finger scrolls.",
    "A cell that cannot be read has another color, and the line below the column says it in words.",
    "Match what is certain before a person sees it. Ask only about the rest.",
  ],
  examples: [
    {
      title: "A list of prices from a supplier",
      kind: "good",
      code: `import * as React from "react"
import { Blocked, BlockedReason } from "@/components/ui/blocked"
import { Button } from "@/components/ui/button"
import { ColumnMatch, matchProblems, type ColumnMatches, type ColumnMatchLabels, type MatchColumn, type MatchField } from "@/components/ui/column-match"

const labels: ColumnMatchLabels = {
  loose: "Not placed yet", placed: "Every name has its column", unused: "Not used", leave: "Leave this column out", fine: "All read", wrong: "Cannot be read", required: "needed", choose: (title) => \`\${title}: choose a column\`,
}
const euro = new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR" })
const fields: MatchField[] = [
  { id: "code", title: "Code", isRequired: true, read: (raw) => (/^[A-Z]{2}-\\d+$/.test(raw) ? raw : undefined), wrong: "Not a code" },
  { id: "price", title: "Price", isRequired: true, read: (raw) => (/^\\d+,\\d\\d$/.test(raw) ? euro.format(Number(raw.replace(",", "."))) : undefined), wrong: "Not a price" },
]
const columns: MatchColumn[] = [
  { id: "a", title: "STOCK_NO", sample: ["KP-1042", "KP-1043"] },
  { id: "b", title: "F1", sample: ["412,50", "618,00"] },
]

export function PriceColumns({ onDone }: { onDone: (matches: ColumnMatches) => void }) {
  const [matches, setMatches] = React.useState<ColumnMatches>({ a: "code" })
  const { missing, unread } = matchProblems(fields, columns, matches)
  return (
    <div className="flex flex-col items-end gap-4">
      <ColumnMatch className="w-full" fields={fields} columns={columns} value={matches} onValueChange={setMatches} labels={labels} />
      <Blocked when={missing.length > 0 || unread.length > 0} render={<Button onClick={() => onDone(matches)}>Go on</Button>}><BlockedReason>Code and Price each need a column that can be read.</BlockedReason></Blocked>
    </div>
  )
}`,
    },
    {
      title: "Columns painted by hand",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { ColumnMatch, type ColumnMatchLabels, type MatchColumn, type MatchField } from "@/components/ui/column-match"

export function PriceColumns({ fields, columns, labels }: { fields: MatchField[]; columns: MatchColumn[]; labels: ColumnMatchLabels }) {
  return <ColumnMatch className="bg-[#eef2ff] p-[7px]" fields={fields} columns={columns} value={{}} onValueChange={() => {}} labels={labels} />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "dropdown-menu"],
  lib: ["pull"],
  screen: {
    unavailable:
      "It needs functions that read the cells of a file, and a file in the app. An agent proposes the matches through the app, which shows them here.",
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "cross-table",
  title: "Cross Table",
  kind: "component",
  group: "Data",
  version: "0.1.1",
  tier: "pro",
  summary:
    "Fields are pulled to the side and to the top, and the records add up. The plate lies on one number, and the records behind it stand beside the table.",
  keywords: [
    "pivot table",
    "pivot",
    "crosstab",
    "cross tabulation",
    "group by",
    "summarize",
    "drill down",
    "olap",
    "breakdown",
    "matrix",
  ],
  useWhen: [
    "People ask how much by what, such as spending by country and month, and the question changes every time.",
    "A sum raises a question, and the records behind it have to be one press away.",
  ],
  avoidWhen: [
    { when: "The records themselves are read or changed.", use: "Data Table or Grid." },
    { when: "The same sums are shown to everybody, always in the same way.", use: "Table." },
    { when: "A course over time matters more than single numbers.", use: "Chart." },
  ],
  parts: [
    {
      name: "CrossTable",
      description:
        "The three beds with the fields, the sums, and the records behind the chosen one. value says which fields go down and which across. It adds up what it is given, so a very large table is grouped on the server first.",
    },
  ],
  variants: [
    {
      prop: "fields[].order",
      value: "values",
      meaning: "The order of the values, such as months. Without it, the largest sum comes first.",
    },
    { prop: "format", value: "function", meaning: "Writes a sum, such as money." },
    {
      prop: "onOpen",
      value: "function",
      meaning: "A record behind a number can be opened. Without it, it is only read.",
    },
    { prop: "value.rows", value: "empty", meaning: "Nothing goes down, and one line holds everything." },
  ],
  accessibility: [
    "Every field is a button with a menu that moves it, so nothing has to be pulled.",
    "The sums are a grid. The arrow keys go from one to the next, Home and End to the ends of a line.",
    "What was chosen and how many records are behind it is read out.",
    "A place without any record has a dash, not a zero.",
    "More than 100 lines or 24 columns become one line that says how many it holds. The sums stay right.",
  ],
  examples: [
    {
      title: "Spending by country and month",
      kind: "good",
      code: `import * as React from "react"
import { CrossTable, type CrossPlaces, type CrossRecord, type CrossTableLabels } from "@/components/ui/cross-table"

const labels: CrossTableLabels = {
  rows: "Down", columns: "Across", out: "Not used", drop: "Pull a field here", nothing: "Nothing left out",
  moveToRows: "Move down", moveToColumns: "Move across", leaveOut: "Leave out", total: "Total", all: "Everything", unknown: "unknown",
  more: (count) => \`and \${count} more\`, records: (count) => \`\${count} records, the largest first\`,
}
const fields = [
  { id: "country", name: "Country" },
  { id: "area", name: "Area" },
  { id: "month", name: "Month", order: ["Oct", "Nov", "Dec"] },
]

export function Spending({ records, open }: { records: CrossRecord[]; open: (id: string) => void }) {
  const [value, setValue] = React.useState<CrossPlaces>({ rows: ["country"], columns: ["month"] })
  return <CrossTable label="Spending" fields={fields} records={records} value={value} onValueChange={setValue} onOpen={open} locale="en-GB" labels={labels} />
}`,
    },
    {
      title: "A raw list for the fields",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { CrossTable, type CrossTableProps } from "@/components/ui/cross-table"

export function Spending(props: CrossTableProps) {
  return (
    <div>
      <select onChange={(event) => props.onValueChange({ rows: [event.target.value], columns: [] })}>
        <option value="country">Country</option>
      </select>
      <CrossTable {...props} />
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["dropdown-menu", "rolling-number", "theme"],
  lib: ["cross", "plate", "pull"],
  screen: {
    parts: [
      {
        name: "CrossTable",
        children: "none",
        events: ["change"],
        props: {
          source: {
            type: "source",
            required: true,
            description: "The records. The app knows their fields and amounts.",
          },
          rows: {
            type: "list",
            description: "The fields that go down, in order.",
            of: { id: { type: "text", required: true, description: "The id of a field." } },
          },
          columns: {
            type: "list",
            description: "The fields that go across, in order.",
            of: { id: { type: "text", required: true, description: "The id of a field." } },
          },
        },
      },
    ],
  },
  changelog: [
    {
      version: "0.1.1",
      notes:
        "In a narrow place the name of a row stands above its numbers, as long as it is, and stays in sight while the numbers are moved sideways. Two to four columns can be seen on a phone instead of one.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

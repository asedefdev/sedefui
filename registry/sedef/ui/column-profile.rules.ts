import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "column-profile",
  title: "Column Profile",
  kind: "component",
  group: "Data",
  version: "0.1.1",
  tier: "pro",
  summary:
    "What a file holds, under each heading: how its values are spread, and what is wrong with them. A press leaves only those rows.",
  keywords: [
    "data quality",
    "data profiling",
    "column statistics",
    "histogram",
    "missing values",
    "duplicates",
    "outliers",
    "data preview",
    "distribution",
  ],
  useWhen: [
    "Somebody opens a file or a table for the first time and has to know if it can be trusted.",
    "Values are missing, come twice or are far from the rest, and people have to see those rows.",
  ],
  avoidWhen: [
    { when: "Each wrong value has to be put right.", use: "Row Check." },
    { when: "The columns still need their meaning.", use: "Column Match." },
    { when: "The numbers themselves are the news.", use: "Chart." },
  ],
  parts: [
    {
      name: "ColumnProfile",
      description:
        "The columns with their facts, and the first rows below. profileOf from lib/profile reads the values of a column. For a large table do the same on the server, and send only the profile and six rows.",
    },
  ],
  variants: [
    { prop: "columns[].profile", value: "left out", meaning: "The column is still being read." },
    { prop: "columns[].format", value: "function", meaning: "Writes the numbers of the column, such as money." },
    {
      prop: "value",
      value: "column and fact",
      meaning: "Only those rows are left. Give them as rows, and their number as count.",
    },
  ],
  accessibility: [
    "Every column is a group with its name, and each fact is a button that says how many rows have it.",
    "The bars are only drawn. What matters in them is also written: the lowest and the highest, or the most frequent.",
    "How many rows are left is read out when it changes.",
    "The rows are a table with the names of the columns as its headings.",
    "Nothing changes its size when rows are left out.",
  ],
  examples: [
    {
      title: "A file before it is imported",
      kind: "good",
      code: `import * as React from "react"
import { ColumnProfile, type ColumnProfileLabels, type FactChoice } from "@/components/ui/column-profile"
import { profileOf } from "@/lib/profile"

const labels: ColumnProfileLabels = {
  facts: { empty: "empty", again: "twice or more", far: "far from the rest" },
  kinds: (count) => \`\${count} kinds\`, different: "nearly all different", fine: "Nothing odd", reading: "Still reading", blank: "empty", all: "Show every row",
  rows: (count, total, column, fact) => (column ? \`\${count} of \${total} rows, where \${column} is \${fact}\` : \`\${total} rows were read\`),
}
type Row = Record<string, string | number | null>

export function FileCheck({ rows, names }: { rows: Row[]; names: Record<string, string> }) {
  const [value, setValue] = React.useState<FactChoice>()
  const profiles = React.useMemo(() => Object.fromEntries(Object.keys(names).map((id) => [id, profileOf(rows.map((row) => row[id]))])), [rows, names])
  const left = value ? profiles[value.column]!.rows[value.fact].map((index) => rows[index]!) : rows
  return (
    <ColumnProfile
      label="invoices.xlsx" columns={Object.entries(names).map(([id, name]) => ({ id, name, profile: profiles[id] }))}
      rows={left} count={left.length} total={rows.length} value={value} onValueChange={setValue} locale="en-GB" labels={labels}
    />
  )
}`,
    },
    {
      title: "Not one of our buttons",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { ColumnProfile, type ColumnProfileProps } from "@/components/ui/column-profile"

export function FileCheck({ next, ...props }: ColumnProfileProps & { next: () => void }) {
  return (
    <div>
      <ColumnProfile {...props} />
      <button onClick={next}>Import</button>
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["button", "rolling-number", "theme"],
  lib: ["plate", "profile"],
  screen: {
    unavailable: "The app reads the file. An agent says what it found, and opens the screen where it can be seen.",
  },
  changelog: [
    {
      version: "0.1.1",
      notes: "What stands in it for screen readers only no longer makes the area around it scroll as well.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

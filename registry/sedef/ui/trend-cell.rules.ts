import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "trend-cell",
  title: "Trend Cell",
  kind: "component",
  group: "Numbers",
  version: "0.1.1",
  tier: "free",
  summary:
    "A line the size of a cell, for a table. The line of the chosen row leaves its cell and becomes the large one, so nobody has to look for it.",
  keywords: [
    "sparkline",
    "mini chart",
    "inline chart",
    "trend column",
    "table chart",
    "master detail",
    "history column",
  ],
  useWhen: [
    "Each row of a table has a history, and people want to see which way it goes.",
    "People go through several rows and want to see each of them large.",
  ],
  avoidWhen: [
    { when: "There is only one history.", use: "Trend, or Chart." },
    { when: "The exact number of each month counts.", use: "Table, with a column for each month." },
    {
      when: "There are more than some fifty rows.",
      use: "Data Table with a Trend Cell in one column, and a Trend beside it.",
    },
  ],
  parts: [
    {
      name: "TrendCell",
      description:
        "The line alone, for a cell of any table. It has no scale: it says which way, and the number beside it says how much.",
    },
    {
      name: "TrendTable",
      description: "A short table with a line in every row, and the line of the chosen row drawn large beside it.",
    },
  ],
  variants: [
    {
      prop: "rows[].note",
      value: "text",
      meaning: "What happened, in one or two sentences. The large line without it leaves people guessing.",
    },
    {
      prop: "TrendCell values",
      value: "any number of them",
      meaning: "A cell shows some fifty points. From more it takes the farthest of each stretch, so no peak is lost.",
    },
    { prop: "onValueChange", value: "set", meaning: "Gives the id of the chosen row, for the rest of the screen." },
  ],
  accessibility: [
    "The rows are a radio group: Tab reaches it once, and the arrow keys go through the rows.",
    "The change stands beside the line as a percentage with its sign for screen readers. The line itself is not read out.",
    "The arrow says the direction, not whether that is good.",
  ],
  examples: [
    {
      title: "Cost by kind",
      kind: "good",
      code: `import * as React from "react"
import { type TrendRow, TrendTable } from "@/components/ui/trend-cell"

const euro = new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR", notation: "compact" })

export function Costs({ rows, months }: { rows: TrendRow[]; months: string[] }) {
  const [at, setAt] = React.useState(rows[0]?.id)
  return (
    <TrendTable
      label="Cost by kind" rows={rows} steps={months} format={(value) => euro.format(value)} locale="en-GB"
      value={at} onValueChange={setAt} empty="No costs were booked yet."
    />
  )
}`,
    },
    {
      title: "Red lines for what costs more",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { TrendCell } from "@/components/ui/trend-cell"

export function Freight({ months }: { months: number[] }) {
  return <TrendCell values={months} className="stroke-red-500" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "rolling-number"],
  lib: ["draw", "plate", "rove"],
  screen: {
    parts: [
      {
        name: "TrendTable",
        children: "none",
        events: ["choose"],
        props: {
          label: { type: "text", required: true, maxLength: 80, description: "Names the list, such as Cost by kind." },
          source: {
            type: "source",
            required: true,
            description: "The rows with their history. The app decides which ones the user may see.",
          },
          chosen: { type: "text", description: "The id of the row that is drawn large." },
        },
      },
    ],
  },
  changelog: [
    { version: "0.1.1", notes: "With very large text on a phone, each name stands over its line." },
    { version: "0.1.0", notes: "First version." },
  ],
})

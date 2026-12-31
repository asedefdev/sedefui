import { defineItem } from "@sedef/rules"

const about =
  "A year for each line, spread over its months. Type the year and the open months share it, or type a month and it is held while the others make up for it. Months that are over lie under the plate and cannot be written."

export default defineItem({
  name: "plan-table",
  title: "Plan Table",
  kind: "component",
  group: "Numbers",
  version: "0.1.1",
  tier: "pro",
  summary: about,
  keywords: [
    "budget",
    "forecast",
    "financial planning",
    "plan versus actual",
    "operating budget",
    "allocation",
    "phasing",
    "spread a year",
    "variance",
    "rolling forecast",
  ],
  useWhen: [
    "A yearly amount has to be written for each month, for a budget or a forecast.",
    "Some months are over, and the rest of the year is planned against what happened.",
  ],
  avoidWhen: [
    { when: "A few assumptions are tried and one result answers.", use: "Scenario." },
    { when: "Rows of any kind are worked on.", use: "Grid." },
    { when: "Numbers are only compared by two things.", use: "Cross Table." },
  ],
  parts: [{ name: "PlanTable", description: about }],
  variants: [
    {
      prop: "rows[].actual",
      value: "numbers",
      meaning: "What happened, from the first month on. These months are over and count for the year.",
    },
    {
      prop: "rows[].agreed",
      value: "twelve numbers",
      meaning: "What was agreed. The months that are over show how far they were off, and the year can go back to it.",
    },
    {
      prop: "rows[].last",
      value: "twelve numbers",
      meaning: "The months of last year, so that a year can take their shape.",
    },
    {
      prop: "rows[].isCost",
      value: "true",
      meaning: "It takes away from the total. When all do, the total is their sum.",
    },
    { prop: "unit", value: "1000", meaning: "A cell shows thousands, and years are spread in whole thousands." },
    { prop: "onValueChange", value: "none", meaning: "It is only looked at." },
  ],
  accessibility: [
    "The arrow keys and Enter go from cell to cell, typing replaces what is there and Escape forgets it.",
    "A month that is held says so in its name, and is not only darker.",
    "Say the unit in label, because the cells only hold numbers.",
    "It does not save. Save value when it changes, and let the app undo it.",
  ],
  examples: [
    {
      title: "The budget of a year",
      kind: "good",
      code: `import * as React from "react"
import { PlanTable, type PlanTableProps } from "@/components/ui/plan-table"

export function Budget({ rows, start, labels }: Pick<PlanTableProps, "rows" | "labels"> & {
  start: PlanTableProps["value"]
}) {
  const [value, setValue] = React.useState(start)
  return (
    <PlanTable
      label="Budget 2027, in thousand euros" rows={rows} value={value} onValueChange={setValue}
      from="2027-01" unit={1000} format={(amount) => "€" + amount} locale="en-GB" labels={labels}
    />
  )
}`,
    },
    {
      title: "Colors by hand for a line over its budget",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { PlanTable, type PlanTableProps } from "@/components/ui/plan-table"

export function Budget(props: PlanTableProps) {
  return <PlanTable {...props} className="text-red-600" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "button", "dropdown-menu", "rolling-number"],
  lib: ["cells", "choice", "draw", "masks", "money", "months", "plate", "rove", "time", "year-plan"],
  screen: {
    parts: [
      {
        name: "PlanTable",
        children: "none",
        events: [],
        props: {
          label: {
            type: "text",
            required: true,
            maxLength: 80,
            description: "What it shows and in which unit, such as Budget 2027, in thousand euros.",
          },
          source: {
            type: "source",
            required: true,
            description: "The lines with what happened, what was agreed and what is planned, as the app knows them.",
          },
        },
      },
    ],
  },
  changelog: [
    { version: "0.1.1", notes: "Compiles with the settings of a new Next.js project, which ask for ES2017." },
    { version: "0.1.0", notes: "First version." },
  ],
})

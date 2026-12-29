import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "heat-table",
  title: "Heat Table",
  kind: "component",
  group: "Numbers",
  version: "0.1.0",
  tier: "pro",
  summary:
    "On which day, at which hour. One ink, and the darker the more. The plate takes a cell, a row, a column, or whatever it is pulled over.",
  keywords: [
    "heatmap",
    "heat map",
    "punch card",
    "busy hours",
    "activity grid",
    "cohort table",
    "time of day",
    "density table",
    "calendar heat",
  ],
  useWhen: [
    "Something happens on some days and at some hours more than on others.",
    "People ask how much a part of it is, such as Monday mornings.",
  ],
  avoidWhen: [
    { when: "Only the days matter, or only the hours.", use: "Chart." },
    {
      when: "There are more than some 30 rows or 24 columns.",
      use: "Add them up first, days to weekdays or minutes to hours.",
    },
    { when: "The cells hold words or are edited.", use: "Table." },
  ],
  parts: [
    {
      name: "HeatTable",
      description:
        "The table, and above it what the plate has taken: which part, how much it is, and how it compares with the average.",
    },
  ],
  variants: [
    { prop: "value", value: "left out", meaning: "Everything is taken." },
    {
      prop: "values",
      value: "undefined in a cell",
      meaning:
        "Nobody knows it yet, such as the rest of this week. It has no ink and does not count for the average. Zero is something else.",
    },
    {
      prop: "columns[].short",
      value: "one to three letters",
      meaning: "In little room only every third one is shown.",
    },
  ],
  accessibility: [
    "The table is one stop for Tab. The arrow keys move the plate, and with Shift they make it larger.",
    "A day or an hour at the edge is a button that takes the whole row or column, so nobody has to pull.",
    "Each cell says its day, its hour and its number, and the part that is taken is read out with its sum.",
    "A finger that goes up or down scrolls the page. One that goes sideways pulls the plate.",
  ],
  examples: [
    {
      title: "When invoices arrive",
      kind: "good",
      code: `import * as React from "react"
import { type HeatHead, type HeatRegion, HeatTable, type HeatTableLabels } from "@/components/ui/heat-table"

const labels: HeatTableLabels = {
  all: "All", take: (name) => \`Take \${name}\`, unit: "invoices", most: (count) => \`\${count} in an hour\`,
  region: ({ rows, columns }) => \`\${rows ? \`\${rows[0].name} to \${rows[1].name}\` : "The whole week"}, \${columns ? \`\${columns[0].name} to \${columns[1].name}\` : "all day"}\`,
  share: ({ share, times }) => \`\${share} of the week, \${times} times an average hour\`,
}

export function Arrivals({ days, hours, counts }: { days: HeatHead[]; hours: HeatHead[]; counts: number[][] }) {
  const [region, setRegion] = React.useState<HeatRegion>()
  return (
    <HeatTable
      label="When invoices arrive" rows={days} columns={hours} values={counts} labels={labels} locale="en-GB"
      value={region} onValueChange={setRegion} empty="No invoice has arrived yet."
    />
  )
}`,
    },
    {
      title: "From green to red",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { HeatTable, type HeatTableProps } from "@/components/ui/heat-table"

export function Arrivals(props: HeatTableProps) {
  return <HeatTable {...props} className="[&_[role=gridcell]]:bg-[#ef4444]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "rolling-number"],
  lib: ["draw", "ink"],
  screen: {
    parts: [
      {
        name: "HeatTable",
        children: "none",
        events: ["region"],
        props: {
          label: {
            type: "text",
            required: true,
            maxLength: 80,
            description: "What is counted and when, such as When invoices arrive.",
          },
          source: {
            type: "source",
            required: true,
            description: "The counts by row and column. The app decides which ones the user may see.",
          },
        },
      },
    ],
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

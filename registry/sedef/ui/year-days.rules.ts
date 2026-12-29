import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "year-days",
  title: "Year Days",
  kind: "component",
  group: "Numbers",
  version: "0.1.0",
  tier: "free",
  summary:
    "Every day of a year at once. A row is a month, a mark is a day, and the darker the more. The plate takes a week, a month, or whatever it is pulled over.",
  keywords: [
    "calendar heatmap",
    "year view",
    "contribution graph",
    "activity",
    "daily volume",
    "seasonality",
    "peak days",
    "holidays",
    "workload by day",
    "fiscal year",
  ],
  useWhen: [
    "People ask which days or weeks of a year were heavy, and whether it is the same every month.",
    "Weekends and holidays explain a part of what is seen.",
    "The sum of a week or a month is wanted without a filter.",
  ],
  avoidWhen: [
    { when: "The hour matters as well as the day.", use: "Heat Table." },
    { when: "The question is where a number is going.", use: "Trend." },
    { when: "A period is chosen for the whole screen, and no amounts are needed for that.", use: "Date Range." },
    { when: "Single days hold appointments or people.", use: "Schedule." },
  ],
  parts: [
    {
      name: "YearDays",
      description:
        "The sum of the days under the plate, the heaviest of them, and twelve rows of days. Give values by day, and closed for holidays with their names.",
    },
  ],
  variants: [
    { prop: "from", value: "2026-04", meaning: "The year begins in April. It is always twelve months." },
    {
      prop: "values",
      value: "without a day",
      meaning: "Nobody knows that day yet, such as tomorrow. It is not the same as 0.",
    },
    {
      prop: "daysOff",
      value: "days of the week",
      meaning:
        "The days that are drawn as a low mark, 0 for Sunday. Holidays in closed look the same and say their name.",
    },
    { prop: "firstDay", value: "0 to 6", meaning: "The day that weeks begin with. A press takes such a week." },
    { prop: "value", value: "undefined", meaning: "The whole year is taken, and no plate is shown." },
  ],
  accessibility: [
    "The days are a grid. The arrow keys to the side go from week to week, those up and down from month to month, and with Shift they add days.",
    "Escape takes the whole year again.",
    "Each day says its date, its holiday and its amount.",
    "Weekends and holidays are told apart by their height, and not only by how dark they are.",
    "In little room a row is 40 pixels high, and a press takes a whole week, so no finger has to hit a single day.",
  ],
  examples: [
    {
      title: "Invoices by day",
      kind: "good",
      code: `import * as React from "react"
import { type DayRange, YearDays, type YearDaysLabels } from "@/components/ui/year-days"

const labels: YearDaysLabels = {
  all: "Year", unit: "invoices", off: "Weekend or holiday",
  take: (name) => \`Take \${name}\`, most: (count) => \`\${count} on one day\`,
  heaviest: ({ day, value }) => \`The heaviest day was \${day} with \${value}.\`,
  share: ({ share, times }) => \`\${share} of the year, \${times} times an average working day\`,
}

export function Arrivals({ invoices }: { invoices: Record<string, number> }) {
  const [days, setDays] = React.useState<DayRange>()
  return (
    <YearDays
      label="Invoices that arrived" from="2026-01" values={invoices} closed={[{ day: "2026-12-25", name: "Christmas Day" }]}
      format={(value) => value.toLocaleString("en-GB")} locale="en-GB" labels={labels} value={days} onValueChange={setDays}
    />
  )
}`,
    },
    {
      title: "Green like somewhere else",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { YearDays, type YearDaysProps } from "@/components/ui/year-days"

export function Arrivals(props: YearDaysProps) {
  return <YearDays {...props} className="[--foreground:#16a34a]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "rolling-number"],
  lib: ["day-range", "draw", "ink", "months", "time"],
  screen: {
    parts: [
      {
        name: "YearDays",
        children: "none",
        events: [],
        props: {
          label: { type: "text", required: true, maxLength: 80, description: "Says what is counted by day." },
          source: {
            type: "source",
            required: true,
            description: "The amounts by day and the holidays, as the app knows them.",
          },
        },
      },
    ],
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

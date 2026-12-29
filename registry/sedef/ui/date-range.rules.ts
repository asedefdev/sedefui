import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "date-range",
  title: "Date Range",
  kind: "component",
  group: "Input",
  version: "0.1.1",
  tier: "free",
  summary:
    "A stretch of days. It is one plate: pull an end, or take it by its middle and move all of it. It knows when the year of the company begins.",
  keywords: [
    "date range picker",
    "period",
    "from to",
    "start and end date",
    "fiscal year",
    "reporting period",
    "last 30 days",
    "time range",
  ],
  useWhen: [
    "A report, a list or a chart is about a period that people choose.",
    "People compare quarters, or count by a year that does not begin in January.",
  ],
  avoidWhen: [
    { when: "Only one day is asked for.", use: "Date Picker." },
    { when: "Only whole months matter, and there is little room.", use: "Month Picker." },
    { when: "The period lies on a chart that is already there.", use: "Chart with range." },
    { when: "It is about hours of a day.", use: "Time Field." },
  ],
  parts: [
    {
      name: "DateRange",
      description:
        "The range in words, the usual periods, the days, and a strip that shows about two years. Put it on a card, or into a Popover behind a button that says the range. Both days of value belong to it.",
    },
  ],
  variants: [
    {
      prop: "yearStart",
      value: "1 to 12",
      meaning:
        "The month in which the fiscal year begins. The quarters and the years of the list follow it. A year has the name of the year in which it ends.",
    },
    {
      prop: "min, max",
      value: "day",
      meaning: "Nothing before or after can be chosen, such as days that have not come.",
    },
    {
      prop: "choices",
      value: "periods",
      meaning: "Periods of your own, such as a season. They stand below the usual ones.",
    },
    { prop: "firstDay", value: "0", meaning: "Weeks begin on Sunday." },
    {
      prop: "today",
      value: "day",
      meaning: "The day it is. Give it on a server, or when the company has a day of its own.",
    },
  ],
  accessibility: [
    "The arrow keys go from day to day, Page Up and Page Down from month to month. Enter chooses one end and then the other.",
    "With Shift the arrow keys pull the end that has the focus.",
    "The strip is a slider. Its arrow keys move the whole range, by months if it is made of whole months.",
    "The range is read out in words when it changes, with the number of days.",
    "Two presses do the same as a pull, for people who cannot hold a button down.",
  ],
  examples: [
    {
      title: "The period of a report, with a year that begins in April",
      kind: "good",
      code: `import { DateRange, type DateRangeLabels, type DayRange } from "@/components/ui/date-range"

const labels: DateRangeLabels = {
  range: (from, to) => \`\${from} to \${to}\`, days: (count, days) => \`\${count} \${days === 1 ? "day" : "days"}\`,
  lastDays: (count) => \`Last \${count} days\`, thisMonth: "This month",
  quarter: (quarter, year) => \`Q\${quarter}, fiscal \${year}\`, yearSoFar: (year) => \`Fiscal \${year} so far\`, year: (year) => \`Fiscal \${year}\`,
  choices: "Periods", earlier: "Earlier", later: "Later", move: "Move the whole range",
}

export function ReportPeriod({ range, setRange }: { range: DayRange; setRange: (range: DayRange) => void }) {
  return <DateRange value={range} onValueChange={setRange} yearStart={4} locale="en-GB" labels={labels} />
}`,
    },
    {
      title: "Two raw fields for the ends",
      kind: "bad",
      violates: "field-label",
      code: `import { DateRange, type DateRangeProps } from "@/components/ui/date-range"
import { Input } from "@/components/ui/input"

export function ReportPeriod(props: DateRangeProps) {
  return (
    <div>
      <DateRange {...props} />
      <Input type="date" value={props.value.from} readOnly />
    </div>
  )
}`,
    },
  ],
  checks: ["field-label"],
  dependencies: ["cn"],
  registryDependencies: ["button", "rolling-number", "theme"],
  lib: ["draw", "in-sight", "plate", "rove", "time", "use-now"],
  screen: {
    parts: [
      {
        name: "DateRange",
        children: "none",
        events: ["change"],
        props: {
          from: { type: "date", required: true, description: "The first day." },
          to: { type: "date", required: true, description: "The last day. It belongs to the range." },
          min: { type: "date", description: "The first day that can be chosen." },
          max: { type: "date", description: "The last day that can be chosen." },
        },
      },
    ],
  },
  changelog: [
    { version: "0.1.1", notes: "A long name of a period goes on in a second line instead of being cut." },
    { version: "0.1.0", notes: "First version." },
  ],
})

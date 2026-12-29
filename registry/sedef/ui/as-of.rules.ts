import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "as-of",
  title: "As Of",
  kind: "component",
  group: "Trust",
  version: "0.1.0",
  tier: "pro",
  summary:
    "A record as it was on any day. The day is pulled over a bed of time, every field goes back with it, and what is different today says what it became.",
  keywords: [
    "history",
    "point in time",
    "time travel",
    "past state",
    "effective date",
    "record history",
    "audit",
    "snapshot",
    "date slider",
    "back in time",
  ],
  useWhen: [
    "Somebody asks how a record stood on a certain day, such as the last day of a quarter.",
    "Several fields changed on different days, and together they explain a decision of that time.",
  ],
  avoidWhen: [
    { when: "The versions of a text matter, not the days.", use: "Versions." },
    { when: "Two texts have to be compared word by word.", use: "Difference." },
    { when: "It matters who did what, over many records.", use: "Audit Trail." },
    { when: "A day has to be chosen for a form.", use: "Date Picker." },
  ],
  parts: [
    {
      name: "AsOf",
      description:
        "The record with its fields, and below it the days. It reads every value from fields[].was, so the app only gives the changes and not a copy for each day.",
    },
    {
      name: "TimeBed",
      description:
        "Only the days, for a screen where more than a record goes back with them. The plate carries the day, and marks are the days on which something changed. valueAt says what stood in a field on that day.",
    },
  ],
  variants: [
    { prop: "value", value: "today", meaning: "Everything is dark, and each value says since when it holds." },
    {
      prop: "value",
      value: "an earlier day",
      meaning: "What is the same today steps back. What is different stays dark and says what it became.",
    },
    {
      prop: "fields[].was",
      value: "begins after the day",
      meaning: "The field was not there yet, and labels.missing stands in its place.",
    },
    { prop: "fields[].wide", value: "true", meaning: "Room for a long value, such as an address." },
  ],
  accessibility: [
    "The plate is a slider that reads out the day in words. The arrow keys go day by day, Home and End to the ends, and Page Up and Page Down from change to change.",
    "A press on the bed brings the plate there, so nobody has to pull.",
    "Whether a value is different today is said in words under it, not only by how dark it is.",
    "From right to left the days run the other way, and so do the keys.",
  ],
  examples: [
    {
      title: "A supplier on the last day of a quarter",
      kind: "good",
      code: `import * as React from "react"
import { AsOf, type AsOfLabels, type PastField } from "@/components/ui/as-of"

const labels: AsOfLabels = {
  now: "As it is today", past: (day) => \`As it was at the end of \${day}\`, back: "Back to today", today: "Today",
  became: (value) => \`now \${value}\`, same: "the same today", since: (day, by) => \`since \${day}, \${by}\`, missing: "Not known yet",
  apart: (count) => (count ? \`\${count} of them \${count === 1 ? "is" : "are"} different today\` : "Nothing has changed since"),
  hint: "Pull the plate back to see an earlier day", day: "The day that is shown",
}

export function SupplierHistory({ name, fields, today }: { name: string; fields: PastField[]; today: string }) {
  const [day, setDay] = React.useState(today)
  return <AsOf title={name} fields={fields} from="2026-01-01" today={today} value={day} onValueChange={setDay} locale="en-GB" labels={labels} />
}`,
    },
    {
      title: "Red for what is different",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { AsOf, type AsOfProps } from "@/components/ui/as-of"

export function SupplierHistory(props: AsOfProps) {
  return <AsOf {...props} className="[&_dd]:text-[#ef4444]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "button", "rolling-number"],
  lib: ["pull", "time", "use-size"],
  screen: {
    unavailable:
      "The past of a record comes from the records of the app, never from an agent. The app places it beside what the agent says.",
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

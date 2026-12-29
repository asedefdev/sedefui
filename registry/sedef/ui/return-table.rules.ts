import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "return-table",
  title: "Return Table",
  kind: "component",
  group: "Numbers",
  version: "0.1.0",
  tier: "pro",
  summary:
    "Whether those who came in the same month are still there. A row is a month, a column is the time since then, and the darker the more remain. The line of the chosen row stands below.",
  keywords: [
    "cohort analysis",
    "cohort table",
    "retention",
    "churn",
    "repeat orders",
    "customer lifetime",
    "staff turnover",
    "survival",
    "triangle",
  ],
  useWhen: [
    "People ask whether customers, staff or subscriptions of one month stay as long as those of another.",
    "A discount or a change of rules in one month should be seen in what came after it.",
    "Groups of different ages have to be compared at the same age.",
  ],
  avoidWhen: [
    { when: "They pass steps, and the time between them does not matter.", use: "Way Through." },
    { when: "The hour or the day of the week is asked for.", use: "Heat Table." },
    { when: "The rows are something else than the beginning of a group.", use: "Cross Table." },
  ],
  parts: [
    {
      name: "ReturnTable",
      description:
        "The share that is still there, the table with one row for each month, and below it the line of the chosen row beside that of the others.",
    },
  ],
  variants: [
    {
      prop: "groups[].stayed",
      value: "as far as it is known",
      meaning: "Leave out the months that are not over yet. A 0 says that everybody has gone.",
    },
    { prop: "groups", value: "24 at most", meaning: "Take quarters instead of months before that." },
    {
      prop: "value",
      value: "undefined",
      meaning:
        "All together are shown. Each month is compared with the one before for the same groups, so the line does not jump when a young group ends.",
    },
  ],
  accessibility: [
    "Each row is a button. The arrow keys go through the rows and choose them, and Escape takes all together again.",
    "All shares stand in a table for screen readers, with the months as its heads.",
    "The shares stand in the places as numbers wherever there is room, so nobody has to tell shades apart.",
    "In little room a row is 40 pixels high.",
  ],
  examples: [
    {
      title: "Customers who order again",
      kind: "good",
      code: `import * as React from "react"
import { type ReturnGroup, ReturnTable, type ReturnTableLabels } from "@/components/ui/return-table"

const labels: ReturnTableLabels = {
  group: "First order", size: "New", after: (count) => \`After \${count} months\`,
  still: ({ size, name, count }) =>
    count === 0 ? \`\${size} customers from \${name} are too new to say.\` : \`of \${size} customers from \${name} still ordered after \${count} months.\`,
  all: ({ size, count }) => \`of all \${size} customers still ordered after \${count} months.\`,
  compare: (others) => \`Of the others it was \${others}.\`,
  choose: "Choose a month to see its line.", others: "The others", everyone: "All customers",
}

export function Customers({ groups }: { groups: ReturnGroup[] }) {
  const [month, setMonth] = React.useState<string>()
  return (
    <ReturnTable
      label="Customers who order again" groups={groups} locale="en-GB" labels={labels}
      value={month} onValueChange={setMonth} empty="There are no orders yet."
    />
  )
}`,
    },
    {
      title: "From red to green",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { ReturnTable, type ReturnTableProps } from "@/components/ui/return-table"

export function Customers(props: ReturnTableProps) {
  return <ReturnTable {...props} className="[--foreground:#16a34a]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "rolling-number"],
  lib: ["draw", "ink", "plate", "remain", "rove"],
  screen: {
    parts: [
      {
        name: "ReturnTable",
        children: "none",
        events: [],
        props: {
          label: { type: "text", required: true, maxLength: 80, description: "Says who is counted." },
          source: {
            type: "source",
            required: true,
            description:
              "The groups and how many of each remained, as the app counts them. An agent cannot give numbers of its own.",
          },
        },
      },
    ],
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

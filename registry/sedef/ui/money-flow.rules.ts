import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "money-flow",
  title: "Money Flow",
  kind: "component",
  group: "Numbers",
  version: "0.1.0",
  tier: "pro",
  summary:
    "From where to where it goes. Choosing a name or a band darkens the same money in every stage, and the others only step back, so the sum always holds.",
  keywords: [
    "sankey",
    "flow diagram",
    "alluvial",
    "funds flow",
    "breakdown",
    "allocation",
    "cost flow",
    "source and destination",
    "budget flow",
  ],
  useWhen: [
    "The same amount can be seen in several ways, such as by country, by purpose and by state.",
    "People ask where the money of one of them went.",
  ],
  avoidWhen: [
    { when: "There is only one way to split it.", use: "Tree List, or Chart." },
    { when: "Things move through steps over time, and some are lost.", use: "Board." },
    { when: "People look up single records.", use: "Data Table with a Filter Bar." },
  ],
  parts: [
    {
      name: "MoneyFlow",
      description:
        "The sum, the stages with their names, and the bands between them. Give the records as they are. It adds them up itself, so every stage has the same sum.",
    },
  ],
  variants: [
    { prop: "stages", value: "two to four", meaning: "On a phone there is room for three." },
    {
      prop: "records",
      value: "as many as there are",
      meaning: "A hundred thousand are added up once. For more, send sums for each path from the server.",
    },
    {
      prop: "value",
      value: "{ [stage]: name }",
      meaning:
        "What is chosen. flowRest stands for the block that holds the small names. Use it to filter the records on the rest of the screen.",
    },
    {
      prop: "records[].path",
      value: "more than eight names in a stage",
      meaning: "The seven largest have a block of their own, and the others share the last one.",
    },
  ],
  accessibility: [
    "Every name is a button that says its sum. The arrow keys go through the names of a stage.",
    "With Shift a second name is added to the first one, which is what a click on a band does.",
    "The other money never disappears. How much it is stands below.",
    "The bands are only for the pointer, and everything they say can be found through the names.",
  ],
  examples: [
    {
      title: "Where the invoices go",
      kind: "good",
      code: `import * as React from "react"
import { type FlowChoice, type FlowRecord, MoneyFlow, type MoneyFlowLabels } from "@/components/ui/money-flow"

const euro = new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR", notation: "compact" })
const labels: MoneyFlowLabels = {
  all: "Everything that was invoiced", chosen: (names) => names.join(", then "), count: (count) => \`\${count} invoices\`, share: ({ share, all }) => \`\${share} of \${all}\`,
  clear: "Show all", choose: "Choose a name, or a band between two.", others: (sum) => \`The other \${sum} stays in sight, only lighter.\`,
  band: ({ from, to, sum }) => \`\${from} to \${to}: \${sum}\`, rest: (count) => \`\${count} others\`,
}

export function Invoices({ invoices }: { invoices: FlowRecord[] }) {
  const [choice, setChoice] = React.useState<FlowChoice>({})
  return (
    <MoneyFlow
      label="Invoices" stages={["Country", "Spent on", "State"]} records={invoices} format={(value) => euro.format(value)} locale="en-GB"
      labels={labels} value={choice} onValueChange={setChoice} empty="No invoice was booked yet."
    />
  )
}`,
    },
    {
      title: "A color for every country",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { MoneyFlow, type MoneyFlowProps } from "@/components/ui/money-flow"

export function Invoices(props: MoneyFlowProps) {
  return <MoneyFlow {...props} className="[&_path]:fill-[#3b82f6]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "button", "rolling-number"],
  lib: ["draw", "rove", "use-size"],
  screen: {
    parts: [
      {
        name: "MoneyFlow",
        children: "none",
        events: ["choose"],
        props: {
          label: { type: "text", required: true, maxLength: 80, description: "What flows, such as Invoices." },
          source: {
            type: "source",
            required: true,
            description:
              "The records with their amount and their name in each stage. The app decides which ones the user may see.",
          },
        },
      },
    ],
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

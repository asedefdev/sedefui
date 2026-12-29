import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "bridge",
  title: "Bridge",
  kind: "component",
  group: "Numbers",
  version: "0.1.0",
  tier: "pro",
  summary:
    "How the first number became the last one, step by step. Each step opens to its records, and they add up to it.",
  keywords: [
    "waterfall chart",
    "variance analysis",
    "variance bridge",
    "walk chart",
    "what changed",
    "month over month",
    "profit bridge",
    "cost analysis",
    "reconciliation",
  ],
  useWhen: [
    "People ask what changed between two months, years or plans.",
    "Each reason is made of records that somebody may want to see.",
    "A month is closed, and somebody has to say why each step is there.",
  ],
  avoidWhen: [
    { when: "How the number moved in between matters.", use: "Trend, or Chart." },
    { when: "The parts are shares of one whole.", use: "Tree List." },
    { when: "It is one number that has to be explained in words.", use: "Number Story." },
  ],
  parts: [
    {
      name: "Bridge",
      description:
        "The two whole bars, the steps between them, and the records of the chosen step. The last number is what the steps add up to, so it cannot be given.",
    },
  ],
  variants: [
    {
      prop: "steps",
      value: "three to eight",
      meaning: "Put what is left into one last step, such as Other. Bars that are too many cannot be named.",
    },
    {
      prop: "steps[].records",
      value: "left out",
      meaning: "They are still loading. Rows without words stand in for them.",
    },
    {
      prop: "steps[].count",
      value: "more than records",
      meaning:
        "Give about four of the largest. One line says how many smaller ones there are, and what they add up to.",
    },
    { prop: "onRecordOpen", value: "set", meaning: "The records are buttons that open." },
    {
      prop: "children",
      value: "anything",
      meaning:
        "Stands in the place of the records, for a screen that asks something about the chosen step, such as who signs it.",
    },
  ],
  accessibility: [
    "The steps are a radio group: Tab reaches it once, and the arrow keys go through them.",
    "The bars do not begin at zero when nobody could see the steps then. This is always said below them.",
    "What adds is dark, what takes away is light, and the sign says it as well. There is no red, because more is not always worse.",
    "In little room the bars lie on their side, one below the other.",
  ],
  examples: [
    {
      title: "Why the cost of a month went up",
      kind: "good",
      code: `import * as React from "react"
import { Bridge, type BridgeLabels, type BridgeStep } from "@/components/ui/bridge"

const euro = new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR", notation: "compact" })
const labels: BridgeLabels = {
  from: ({ value, count }) => \`\${value} from \${count} records\`, rest: (count) => \`\${count} smaller ones\`, choose: "Choose a step to see what it is made of.",
  floor: (from) => \`The bars begin at \${from}, so that the steps can be seen.\`, zero: "The bars begin at zero.",
}

export function CostChange({ november, steps, open }: { november: number; steps: BridgeStep[]; open: (record: string) => void }) {
  const [at, setAt] = React.useState<string>()
  return (
    <Bridge
      label="Operating cost, November to December" start={{ name: "November", value: november }} end="December" steps={steps}
      format={(value) => euro.format(value)} labels={labels} value={at} onValueChange={setAt} onRecordOpen={open}
    />
  )
}`,
    },
    {
      title: "Red and green steps",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Bridge, type BridgeProps } from "@/components/ui/bridge"

export function CostChange(props: BridgeProps) {
  return <Bridge {...props} className="[&_button]:bg-red-100" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "rolling-number", "skeleton"],
  lib: ["plate", "rove"],
  screen: {
    parts: [
      {
        name: "Bridge",
        children: "none",
        events: ["choose", "open"],
        props: {
          label: {
            type: "text",
            required: true,
            maxLength: 80,
            description: "What is explained, such as Operating cost, November to December.",
          },
          source: {
            type: "source",
            required: true,
            description:
              "The first number, the steps and their records. The app adds them up, and an agent cannot put in a step of its own.",
          },
          chosen: { type: "text", description: "The id of the step that is open." },
        },
      },
    ],
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "spread",
  title: "Spread",
  kind: "component",
  group: "Numbers",
  version: "0.1.0",
  tier: "pro",
  summary:
    "Who differs from the others. Everyone is a dot, the plate lies under what is usual, and whoever is far from it stands there by name.",
  keywords: [
    "distribution",
    "outliers",
    "box plot",
    "beeswarm",
    "dot plot",
    "strip plot",
    "histogram",
    "anomaly",
    "benchmark",
    "compare suppliers",
  ],
  useWhen: [
    "People ask who is unlike the others, and by how much.",
    "What counts as usual is a question of judgment, and people want to move that line.",
    "The same ones are compared by several measures in turn.",
  ],
  avoidWhen: [
    { when: "They have an order that matters, or a place.", use: "Region Map, or Table sorted by the number." },
    { when: "It is one of them over time.", use: "Trend." },
    { when: "There are fewer than eight.", use: "Table." },
  ],
  parts: [{ name: "Spread", description: "The sentence on how many are far, the dots, and who the chosen one is." }],
  variants: [
    {
      prop: "limits",
      value: "by the id of the measure",
      meaning: "What people have set as usual. Without it the range is counted from the middle half of the numbers.",
    },
    {
      prop: "onLimitsChange",
      value: "set",
      meaning: "The edges of the plate can be pulled, and a button takes them back.",
    },
    {
      prop: "items",
      value: "more than 600",
      meaning:
        "The many become one shape, and only the 200 farthest stay dots. The keyboard and value still reach everyone.",
    },
    { prop: "items[].values", value: "undefined", meaning: "Left out of this measure, and counted in the others." },
  ],
  accessibility: [
    "The dots are one slider: the arrow keys go from one to the next in the order of their numbers, and each says its name and its number.",
    "The names of those who are far are buttons.",
    "Both edges of the plate are sliders with names.",
    "Being far from the rest is a fact, not a fault. So it is said in ink, without a color.",
  ],
  examples: [
    {
      title: "Suppliers by delivery and price",
      kind: "good",
      code: `import * as React from "react"
import { Spread, type SpreadItem, type SpreadLabels, type SpreadMeasure, type SpreadRange } from "@/components/ui/spread"

const measures: SpreadMeasure[] = [
  { id: "days", name: "Delivery", format: (value) => \`\${value.toFixed(1)} days\`, away: (gap, isAbove) => \`\${gap} \${isAbove ? "later" : "earlier"} than the middle\` },
  { id: "price", name: "Price", format: (value) => \`\${value.toFixed(1)}%\`, away: (gap, isAbove) => \`\${gap} \${isAbove ? "more" : "less"} than the middle\` },
]
const labels: SpreadLabels = {
  far: (count) => \`\${count} suppliers\`, usual: ({ count, from, to }) => \`are far from the rest. \${count} lie between \${from} and \${to}.\`, measure: "Measure",
  from: "Usual from", to: "Usual up to", again: "Usual range again", middle: (value) => \`half below \${value}\`,
  choose: (count) => \`Every dot is one of \${count} suppliers. Choose one to see who it is.\`,
}

export function Suppliers({ suppliers }: { suppliers: SpreadItem[] }) {
  const [at, setAt] = React.useState<string>()
  const [limits, setLimits] = React.useState<Record<string, SpreadRange>>({})
  return (
    <Spread
      label="Suppliers compared" items={suppliers} measures={measures} labels={labels} value={at} onValueChange={setAt}
      limits={limits} onLimitsChange={setLimits} empty="There is no supplier yet."
    />
  )
}`,
    },
    {
      title: "Outliers in red",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Spread, type SpreadProps } from "@/components/ui/spread"

export function Suppliers(props: SpreadProps) {
  return <Spread {...props} className="text-red-600" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "button", "rolling-number", "segmented-control"],
  lib: ["draw", "plate", "rove", "use-size"],
  screen: {
    parts: [
      {
        name: "Spread",
        children: "none",
        events: ["choose"],
        props: {
          label: {
            type: "text",
            required: true,
            maxLength: 80,
            description: "Who is compared, such as Suppliers compared.",
          },
          source: {
            type: "source",
            required: true,
            description: "Everyone with their numbers, and the measures. The app decides who the user may see.",
          },
          chosen: { type: "text", description: "The id of the one that is looked at." },
        },
      },
    ],
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "layers",
  title: "Layers",
  kind: "component",
  group: "Numbers",
  version: "0.1.0",
  tier: "pro",
  summary:
    "What a total is made of over time. The chosen layer comes down to the floor and is read from there, while the others keep their place. The plate is the period that is looked at.",
  keywords: [
    "stacked area chart",
    "area chart",
    "composition over time",
    "cost structure",
    "mix",
    "share over time",
    "stack",
    "time series",
    "baseline",
  ],
  useWhen: [
    "A total grows, and people ask which of its parts got smaller.",
    "Two to twelve parts add up to something that matters as a whole.",
    "The same drawing should answer for a quarter as well as for three years.",
  ],
  avoidWhen: [
    { when: "The parts are looked at for one period only.", use: "Parts." },
    { when: "The lines are compared, and their sum means nothing.", use: "Compare Lines." },
    { when: "The question is what made the difference between two months.", use: "Bridge." },
    { when: "Some amounts are below zero.", use: "Compare Lines." },
  ],
  parts: [
    {
      name: "Layers",
      description:
        "The number at the end of the period, who got smaller in it, the drawing, and the names at its end. A press on a layer or on its name takes it down to the floor.",
    },
  ],
  variants: [
    {
      prop: "layers",
      value: "in order",
      meaning: "The first one lies at the bottom. Put steady ones there and restless ones on top. Twelve at most.",
    },
    {
      prop: "range",
      value: "two places in dates",
      meaning: "The plate lies from the first to the last of them, and every change is counted between these two.",
    },
    { prop: "value", value: "undefined", meaning: "No layer is on the floor, and the number is that of all together." },
    { prop: "dates", value: "400 at most", meaning: "Add up days to weeks before that, on the server." },
  ],
  accessibility: [
    "The names are buttons that say whether they are chosen, and each says how much it changed in the period.",
    "The plate and its two edges are sliders. The arrow keys, Home and End move them, and they say their dates.",
    "The same numbers stand in a table for screen readers.",
    "Layers are told apart by their place and their name, and by a gap between them.",
  ],
  examples: [
    {
      title: "Costs by month",
      kind: "good",
      code: `import * as React from "react"
import { type Layer, type LayerRange, Layers, type LayersLabels } from "@/components/ui/layers"

const euro = new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR", notation: "compact" })
const labels: LayersLabels = {
  total: "All costs", period: "Period", from: "Beginning of the period", to: "End of the period", date: "Month",
  since: ({ change, from, to }) => \`in \${to}, \${change} since \${from}\`,
  smaller: (those) =>
    those.length ? \`Got smaller: \${those.map((one) => \`\${one.name} (\${one.change})\`).join(", ")}.\` : "Nothing got smaller.",
}

export function Costs({ months, layers }: { months: string[]; layers: Layer[] }) {
  const [layer, setLayer] = React.useState<string>()
  const [range, setRange] = React.useState<LayerRange>()
  return (
    <Layers
      label="Costs by month" dates={months} layers={layers} format={(value) => euro.format(value)} locale="en-GB"
      labels={labels} value={layer} onValueChange={setLayer} range={range} onRangeChange={setRange} empty="There are no costs yet."
    />
  )
}`,
    },
    {
      title: "A rainbow of layers",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Layers, type LayersProps } from "@/components/ui/layers"

export function Costs(props: LayersProps) {
  return <Layers {...props} className="[&_path:nth-child(2)]:fill-[#f97316]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "rolling-number"],
  lib: ["axis", "draw", "plate", "pull", "rove", "time", "use-size"],
  screen: {
    parts: [
      {
        name: "Layers",
        children: "none",
        events: [],
        props: {
          label: {
            type: "text",
            required: true,
            maxLength: 80,
            description: "Says what is drawn, such as Costs by month.",
          },
          source: {
            type: "source",
            required: true,
            description: "The dates and the layers, as the app counts them. An agent cannot give amounts of its own.",
          },
        },
      },
    ],
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

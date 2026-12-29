import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "parts",
  title: "Parts",
  kind: "component",
  group: "Numbers",
  version: "0.1.0",
  tier: "free",
  summary:
    "What a sum is made of. Every part is a piece as wide as its share. A press lays it on the plate and opens it to what is in it, and the same place leads back.",
  keywords: [
    "pie chart",
    "donut",
    "treemap",
    "breakdown",
    "share",
    "composition",
    "part to whole",
    "proportion",
    "stacked bar",
    "drill down",
    "cost breakdown",
  ],
  useWhen: [
    "People ask where most of an amount goes, and then what that is made of.",
    "The parts add up to one sum, and none of them is below zero.",
    "There are many small parts that should not get lost, and not get in the way either.",
  ],
  avoidWhen: [
    { when: "The parts are compared over time.", use: "Layers." },
    { when: "The question is why a sum changed.", use: "Bridge." },
    { when: "The same amount is divided in several ways at once.", use: "Money Flow." },
    { when: "Every part has to be read with its exact amount.", use: "Ranking, or a table." },
  ],
  parts: [
    {
      name: "Parts",
      description:
        "The sum, one sentence on the largest part, and the bed with the pieces. Give items, which may hold parts of their own, and value for what is open.",
    },
  ],
  variants: [
    {
      prop: "items",
      value: "with parts",
      meaning:
        "Such an item has no value of its own. It is always what its parts add up to, so the sum stays the same when it opens.",
    },
    {
      prop: "value",
      value: "ids",
      meaning:
        "The way to the open part, from the outermost to the innermost. partsRest stands for the small ones. What fits by name depends on the width, so an id in the small ones is found as well.",
    },
    {
      prop: "onItemOpen",
      value: "set",
      meaning:
        "A part without parts of its own is a button too, and opens what the app shows for it, such as its invoices.",
    },
  ],
  accessibility: [
    "The parts are a list, the largest first, and each says its name, its amount and mostly its share.",
    "Every part that opens is a button that says whether it is open. Its place stays, and the focus stays on it.",
    "Escape leads one step back.",
    "How dark a piece is only repeats how wide it is.",
  ],
  examples: [
    {
      title: "Spending, down to the supplier",
      kind: "good",
      code: `import * as React from "react"
import { Parts, type PartItem, type PartsLabels } from "@/components/ui/parts"

const euro = new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR", notation: "compact" })
const labels: PartsLabels = {
  rest: (count) => \`\${count} smaller ones\`,
  back: (to) => \`Back to \${to}\`,
  share: ({ share, all }) => \`\${share} of \${all}\`,
  largest: ({ name, share }) => \`The largest part is \${name}, \${share}.\`,
}

export function Spending({ items }: { items: PartItem[] }) {
  const [path, setPath] = React.useState<string[]>([])
  return (
    <Parts
      label="All spending in 2026" items={items} format={(value) => euro.format(value)} locale="en-GB"
      labels={labels} value={path} onValueChange={setPath} empty="Nothing was spent yet."
    />
  )
}`,
    },
    {
      title: "A color for every part",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Parts, type PartsProps } from "@/components/ui/parts"

export function Spending(props: PartsProps) {
  return <Parts {...props} className="text-[#7c3aed]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "rolling-number"],
  lib: ["ink", "parts", "plate", "use-size"],
  screen: {
    parts: [
      {
        name: "Parts",
        children: "none",
        events: [],
        props: {
          label: {
            type: "text",
            required: true,
            maxLength: 80,
            description: "Says what is divided, such as All spending in 2026.",
          },
          source: {
            type: "source",
            required: true,
            description: "The sum and its parts, as the app counts them. An agent cannot give amounts of its own.",
          },
        },
      },
    ],
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

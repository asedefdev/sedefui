import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "relation",
  title: "Relation",
  kind: "component",
  group: "Numbers",
  version: "0.1.0",
  tier: "pro",
  summary:
    "Whether two numbers have to do with each other. Every record is a dot, the strength is said in words, and the plate takes the records it is pulled over.",
  keywords: [
    "scatter plot",
    "scatter chart",
    "correlation",
    "dot plot",
    "outliers",
    "brush selection",
    "two measures",
    "regression",
    "point cloud",
  ],
  useWhen: [
    "People ask whether one number is large where another one is.",
    "Records that lie apart from the others should be found and taken to the rest of the screen.",
    "There are twenty to twenty thousand records with two numbers each.",
  ],
  avoidWhen: [
    { when: "Only one number is looked at, and how it is spread.", use: "Spread." },
    { when: "One of the two is time.", use: "Trend or Compare Lines." },
    { when: "One of the two is a name and not a number.", use: "Chart." },
  ],
  parts: [
    {
      name: "Relation",
      description:
        "A sentence about the strength, the number of records under the plate, and the dots with a line through their middle. It hands over the region and the ids of the records in it.",
    },
  ],
  variants: [
    {
      prop: "labels.strength",
      value: "few, none, weak, clear, strong",
      meaning:
        "The strength comes from the order of the records, so single very large ones do not decide it. Below 20 records it is few, and no line is drawn.",
    },
    {
      prop: "items",
      value: "20,000 at most",
      meaning: "They are drawn as one picture. Take a random part of them on the server before that, and say so.",
    },
    { prop: "value", value: "undefined", meaning: "No plate lies on the drawing, and all records count." },
  ],
  accessibility: [
    "The drawing takes the focus. An arrow key lays the plate in the middle, then moves it, with Shift it changes its size, and Escape takes it away.",
    "The number of records under the plate is read out once it lies still.",
    "A table for screen readers holds ten groups of the same size, each with the middle of the other number.",
    "A finger that goes up or down still scrolls the page, unless it holds the plate.",
    "The sentence never says that one number is the reason for the other.",
  ],
  examples: [
    {
      title: "Amount and days until payment",
      kind: "good",
      code: `import * as React from "react"
import { Relation, type RelationItem, type RelationLabels, type RelationRegion } from "@/components/ui/relation"

const often = { weak: "sometimes", clear: "often", strong: "usually" }
const labels: RelationLabels = {
  strength: (strength, isMore) =>
    strength === "few" ? "There are too few invoices to say anything."
    : strength === "none" ? "Large and small invoices are paid equally fast."
    : \`Larger invoices are \${often[strength]} paid \${isMore ? "later" : "sooner"}.\`,
  caution: "The line runs through their middle. It does not say why.",
  of: (all) => \`of \${all} invoices\`,
  middle: ({ x, y }) => \`Half of them are below \${x}, and half were paid within \${y}.\`,
  choose: "Every dot is an invoice. Pull over some of them to take them.",
  clear: "Take all", count: "Invoices",
}

export function Payments({ invoices, onTake }: { invoices: RelationItem[]; onTake: (ids: string[]) => void }) {
  const [region, setRegion] = React.useState<RelationRegion>()
  return (
    <Relation
      label="Amount and days until payment" items={invoices} locale="en-GB" labels={labels} value={region}
      x={{ name: "Amount", format: (value) => \`€\${value.toLocaleString("en-GB")}\` }}
      y={{ name: "Days until payment", format: (value) => \`\${Math.round(value)} days\` }}
      onValueChange={(next, ids) => { setRegion(next); onTake(ids) }} empty="There are no paid invoices yet."
    />
  )
}`,
    },
    {
      title: "Orange dots",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Relation, type RelationProps } from "@/components/ui/relation"

export function Payments(props: RelationProps) {
  return <Relation {...props} className="[&_canvas]:text-[#f97316]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "button", "rolling-number"],
  lib: ["axis", "draw", "pull", "relation", "use-size"],
  screen: {
    parts: [
      {
        name: "Relation",
        children: "none",
        events: [],
        props: {
          label: { type: "text", required: true, maxLength: 80, description: "Says which two numbers are compared." },
          source: {
            type: "source",
            required: true,
            description:
              "The records with their two numbers, as the app knows them. An agent cannot give amounts of its own.",
          },
        },
      },
    ],
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

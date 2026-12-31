import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "price-steps",
  title: "Price Steps",
  kind: "component",
  group: "Numbers",
  version: "0.1.1",
  tier: "pro",
  summary:
    "Prices that change with the quantity. Steps lie on one bed without gaps, their beginnings are pulled or typed, and a sample order shows at once what it costs.",
  keywords: [
    "tiered pricing",
    "volume discount",
    "price breaks",
    "graduated pricing",
    "bulk price",
    "price list",
    "quantity discount",
    "wholesale",
  ],
  useWhen: [
    "Somebody sets what a thing costs in larger quantities.",
    "A buyer wants to know from which quantity on it is worth ordering more.",
  ],
  avoidWhen: [
    { when: "A customer chooses between plans.", use: "Plan Choice." },
    { when: "There is one price.", use: "Money Field." },
    { when: "One number is felt out on a scale.", use: "Slider." },
  ],
  parts: [
    {
      name: "PriceSteps",
      description:
        "Prices that change with the quantity. The steps lie on one bed, their beginnings are pulled or typed, and a sample order shows at once what it costs. Prices are whole numbers of the smallest unit of the currency, such as 380 for €3.80, the same as in Line Items.",
    },
  ],
  variants: [
    {
      prop: "steps",
      value: "price: 380",
      meaning:
        "€3.80 for one. Never write 3.8. A currency without a smaller unit, such as the yen, counts in whole ones.",
    },
    {
      prop: "graduated",
      value: "false",
      meaning: "All pieces cost what the step of the whole quantity says. This is the usual one.",
    },
    {
      prop: "graduated",
      value: "true",
      meaning: "Each piece costs what its own step says, so more never costs less in all.",
    },
    {
      prop: "onStepsChange",
      value: "left out",
      meaning: "The steps can be read, and the sample order can still be tried.",
    },
    {
      prop: "most",
      value: "5000",
      meaning: "The largest quantity in the drawing. Without it, well above the last step.",
    },
  ],
  accessibility: [
    "A price or a quantity below zero cannot be there. What was typed stays and is marked as wrong, and the value remains as it was.",
    "The beginning of each step is a slider. The arrow keys move it, with Shift ten times as far, and it stops one piece before its neighbors.",
    "The sample order is a slider too, and says the quantity with what it costs.",
    "Everything that is pulled can also be typed. What the darker end of a step means stands in words beside it.",
  ],
  examples: [
    {
      title: "Prices for resellers",
      kind: "good",
      code: `import * as React from "react"
import { type PriceStep, PriceSteps, type PriceStepsLabels } from "@/components/ui/price-steps"

const labels: PriceStepsLabels = {
  sample: "Sample order", unit: "pieces", begins: "From", each: "each", average: (price) => \`\${price} each.\`,
  cheaper: (quantity, amount, less) => \`\${quantity} would cost \${amount}, \${less} less.\`, wasted: (from, next) => \`From \${from} on, \${next} cost less in all\`,
  dearer: "Not cheaper than the step before", add: (quantity) => \`Add a step from \${quantity}\`, remove: (quantity) => \`Remove the step from \${quantity}\`,
  beginning: (step) => \`Step \${step} begins at\`, price: (step) => \`Price of step \${step}\`,
}

export function Resale({ steps, onStepsChange }: { steps: PriceStep[]; onStepsChange: (steps: PriceStep[]) => void }) {
  const [quantity, setQuantity] = React.useState(460)
  return (
    <PriceSteps
      label="Prices for resellers" steps={steps} onStepsChange={onStepsChange}
      quantity={quantity} onQuantityChange={setQuantity} currency="EUR" locale="en-GB" labels={labels}
    />
  )
}`,
    },
    {
      title: "Steps in several colors",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { PriceSteps, type PriceStepsProps } from "@/components/ui/price-steps"

export function Resale(props: PriceStepsProps) {
  return <PriceSteps {...props} className="[&_.nacre]:bg-[#86efac]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["button", "input", "rolling-number", "theme"],
  lib: ["amount", "draw", "masks", "money", "price-steps", "pull", "rove", "use-size"],
  screen: {
    unavailable: "Prices are set by a person. An agent may propose other steps, and hands them over as a change.",
  },
  changelog: [
    { version: "0.1.1", notes: "Compiles with the settings of a new Next.js project, which ask for ES2017." },
    { version: "0.1.0", notes: "First version." },
  ],
})

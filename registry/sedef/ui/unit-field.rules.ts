import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "unit-field",
  title: "Unit Field",
  kind: "component",
  group: "Input",
  version: "0.1.0",
  tier: "free",
  summary:
    "An amount and its unit, such as 12 boxes. What it is in the other units rolls beneath it, and with another unit the amount stays the same.",
  keywords: [
    "unit input",
    "quantity",
    "unit of measure",
    "unit converter",
    "weight input",
    "pieces and boxes",
    "packaging unit",
    "measurement",
    "number with unit",
  ],
  useWhen: [
    "The same amount is counted in more than one way, such as in pieces, boxes and pallets.",
    "An order can go wrong because 12 was typed and nobody saw whether it meant boxes or pieces.",
  ],
  avoidWhen: [
    { when: "It is money.", use: "Money Field. A currency is not converted while somebody types." },
    { when: "There is only one unit.", use: "Number Field with unit." },
    { when: "The amount is felt out by pulling it.", use: "Slider." },
  ],
  parts: [
    {
      name: "UnitField",
      description:
        "An amount and its unit. What it is in the other units rolls beneath it, and with another unit the amount stays the same.",
    },
  ],
  variants: [
    {
      prop: "units",
      value: '[{ value: "box", name: "Boxes", size: 24, say }]',
      meaning:
        "size says how many of the smallest unit are in one. Two or three units stand side by side, more are in a menu that says the amount in each.",
    },
    {
      prop: "units.whole",
      value: "true",
      meaning:
        "On the smallest unit, when it cannot be split. Then 12.3 boxes are not taken without a word, and 2,000 pieces are read as pallets, boxes and what is left.",
    },
    { prop: "error", value: '"Gulf Bearings has only 260 boxes"', meaning: "This amount cannot be." },
  ],
  accessibility: [
    "label names the number, and labels.unit the choice of the unit.",
    "The arrow keys choose the unit once the focus is on it.",
    "The amount in the other units is read out with the field.",
  ],
  examples: [
    {
      title: "How much to order",
      kind: "good",
      code: `import * as React from "react"
import { type Unit, UnitField } from "@/components/ui/unit-field"

const units: Unit[] = [
  { value: "piece", name: "Pieces", size: 1, whole: true, say: (written) => \`\${written} pieces\` },
  { value: "box", name: "Boxes", size: 24, say: (written) => \`\${written} boxes\` },
]
const labels = { unit: "Unit", split: (name: string) => \`\${name} cannot be split\` }

export function Order() {
  const [pieces, setPieces] = React.useState<number | null>(288)
  const [unit, setUnit] = React.useState("box")
  return (
    <UnitField
      label="Bearings to order"
      value={pieces}
      onValueChange={setPieces}
      units={units}
      unit={unit}
      onUnitChange={setUnit}
      locale="en"
      labels={labels}
    />
  )
}`,
    },
    {
      title: "A plain number, with its unit only in the placeholder",
      kind: "bad",
      violates: "field-label",
      code: `import { Input } from "@/components/ui/input"
import { UnitField, type UnitFieldProps } from "@/components/ui/unit-field"

export function Order(props: UnitFieldProps) {
  return (
    <form>
      <UnitField {...props} />
      <Input placeholder="Weight in kg" />
    </form>
  )
}`,
    },
  ],
  checks: ["field-label"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["dropdown-menu", "field", "theme"],
  lib: ["masks", "rove", "shaped-input", "units", "use-field-value"],
  screen: {
    unavailable: "Its units write themselves with functions. For a number that an agent asks for, use Number Field.",
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

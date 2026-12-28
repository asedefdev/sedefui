import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "number-field",
  title: "Number Field",
  kind: "component",
  group: "Input",
  version: "0.2.0",
  tier: "free",
  summary: "A number to type or to pull. With a scale, it shows where it lies between its limits.",
  keywords: [
    "number input",
    "numeric",
    "stepper",
    "spinner",
    "spinbutton",
    "slider",
    "range slider",
    "currency",
    "money",
    "amount",
    "percent",
    "quantity",
    "scrub",
  ],
  useWhen: [
    "The user gives an amount, a count, a percentage or a limit.",
    "People try values out and look at what follows. Pulling changes the number without a keyboard.",
    "The place between two limits says something, such as a budget or the temperature of a model. Then pass scale.",
  ],
  avoidWhen: [
    {
      when: "The digits are a name and not an amount, such as a phone number, an IBAN or a year of birth.",
      use: 'Input with inputMode="numeric".',
    },
    { when: "Two to five values are possible.", use: "Segmented Control." },
  ],
  parts: [
    {
      name: "NumberField",
      description:
        "The whole field. A click types, a pull to the side changes. locale and format decide how the number is written, and value is always a plain number, or null when the field is empty. Without scale it has a button for less and one for more.",
    },
  ],
  variants: [
    {
      prop: "scale",
      value: "true",
      meaning:
        "The number is a plate between min and max, and is pulled at its edge. Use it when both limits are real.",
    },
    { prop: "stops", value: "[120000]", meaning: "With scale: places the pull catches on, such as the usual value." },
  ],
  accessibility: [
    "Name it with FieldLabel, or pass aria-label.",
    "The arrow keys change it by one step, with Shift by ten. Home and End go to the limits. Nobody has to pull.",
    "Decrease and increase labels are required without scale, because the buttons only show signs.",
    "Say in FieldDescription why a limit exists. A typed number beyond min or max goes back to the limit.",
  ],
  examples: [
    {
      title: "A limit for the agent, with the usual one marked",
      kind: "good",
      code: `import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { NumberField } from "@/components/ui/number-field"

const money = { style: "currency", currency: "EUR", maximumFractionDigits: 0 } as const

export function AskAbove({ limit, onChange }: { limit: number | null; onChange: (limit: number | null) => void }) {
  return (
    <Field name="limit">
      <FieldLabel>Ask me above</FieldLabel>
      <NumberField scale min={0} max={5000} step={50} stops={[1200]} locale="en" format={money} value={limit} onValueChange={onChange} />
      <FieldDescription>Below this, the agent pays without asking.</FieldDescription>
    </Field>
  )
}`,
    },
    {
      title: "A count with a unit",
      kind: "good",
      code: `import { Field, FieldLabel } from "@/components/ui/field"
import { NumberField } from "@/components/ui/number-field"

export function Seats() {
  return (
    <Field name="seats">
      <FieldLabel>Seats</FieldLabel>
      <NumberField locale="en" unit="people" min={1} defaultValue={12} decreaseLabel="Fewer seats" increaseLabel="More seats" />
    </Field>
  )
}`,
    },
    {
      title: "A number without a name",
      kind: "bad",
      violates: "field-label",
      code: `import { NumberField } from "@/components/ui/number-field"

export function Seats() {
  return <NumberField locale="en" unit="people" decreaseLabel="Less" increaseLabel="More" />
}`,
    },
  ],
  checks: ["field-label"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme", "rolling-number"],
  lib: ["use-field-value"],
  screen: {
    parts: [
      {
        name: "NumberField",
        children: "none",
        events: ["change"],
        props: {
          name: { type: "text", required: true, description: "The key of the value when an action reads the form." },
          value: { type: "number", description: "The number at the start." },
          min: { type: "number", description: "The lowest number the user can give." },
          max: { type: "number", description: "The highest number the user can give." },
          step: { type: "number", description: "What one press changes it by." },
          unit: { type: "text", maxLength: 20, description: "A word behind the number, such as days." },
          scale: { type: "boolean", description: "Whether it shows its place between min and max. It needs both." },
        },
      },
    ],
  },
  changelog: [
    { version: "0.2.0", notes: "In use, the bed turns to a plate and rises. An error no longer colors the field." },
    { version: "0.1.0", notes: "First version." },
  ],
})

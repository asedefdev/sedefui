import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "slider",
  title: "Slider",
  kind: "component",
  group: "Input",
  version: "0.1.1",
  tier: "free",
  summary:
    "Feels out a value by pulling it. The value stands on what is pulled, and a pull stops where it means something.",
  keywords: ["range slider", "range input", "track bar", "price range", "min max", "threshold", "histogram"],
  useWhen: [
    "People look for a value by watching what follows from it, such as how many invoices would wait.",
    "A list is narrowed to a range, such as amounts from €800 to €12,000.",
    "Some places on the scale have a meaning, such as the limit of each role. Pass marks.",
  ],
  avoidWhen: [
    { when: "The exact number is known and only has to be typed.", use: "Number Field." },
    { when: "There are two to five values.", use: "Segmented Control." },
    { when: "The value is a day or a month.", use: "Date Picker or Month Picker." },
  ],
  parts: [
    {
      name: "Slider",
      description:
        "A value that is felt out by pulling it. Give it two numbers for a range, which is also pulled by its middle.",
    },
  ],
  variants: [
    { prop: "value", value: "[800, 12000]", meaning: "A range. It needs labels for its two ends." },
    {
      prop: "marks",
      value: '[{ value: 5000, label: "Clerk" }]',
      meaning:
        "Places that mean something. A pull stops at them, a press on the name goes there, and the arrow keys go past them step by step. Names that stand close together move apart, or go on in a second row, so none is cut.",
    },
    {
      prop: "bars",
      value: "[4, 12, 31, 18]",
      meaning: "How many there are on each part of the scale. Those inside are strong.",
    },
    {
      prop: "format",
      value: "(value) => money.format(value)",
      meaning:
        "Writes the value. For a scale that is not even, let value be the place on the scale and write here what it stands for.",
    },
  ],
  accessibility: [
    "Name it with FieldLabel, or pass aria-label. A range also needs labels for its two ends.",
    "The arrow keys change it by one step, with Shift by ten. Home and End go to the limits. Nobody has to pull.",
    "Say beside it what follows from the value. That sentence is why somebody pulls.",
    "In right-to-left languages, wrap the app in DirectionProvider from @base-ui/react/direction-provider.",
  ],
  examples: [
    {
      title: "A limit with the roles on it",
      kind: "good",
      code: `import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Slider } from "@/components/ui/slider"

const money = new Intl.NumberFormat("en", { style: "currency", currency: "EUR", maximumFractionDigits: 0 })
const roles = [{ value: 5000, label: "Clerk" }, { value: 20000, label: "Manager" }, { value: 40000, label: "Director" }]

export function SecondPerson({ limit, onChange, waiting }: { limit: number; onChange: (limit: number) => void; waiting: number }) {
  return (
    <Field name="limit">
      <FieldLabel>An invoice needs a second person above</FieldLabel>
      <Slider value={limit} onValueChange={onChange} max={50000} step={500} format={money.format} marks={roles} />
      <FieldDescription>{waiting} invoices a year would wait.</FieldDescription>
    </Field>
  )
}`,
    },
    {
      title: "A range with what lies in it",
      kind: "good",
      code: `import { Slider } from "@/components/ui/slider"

export function AmountRange({ range, onChange, bars }: { range: [number, number]; onChange: (range: [number, number]) => void; bars: number[] }) {
  return <Slider aria-label="Amount" labels={{ from: "From", to: "To" }} value={range} onValueChange={onChange} max={50000} step={500} bars={bars} />
}`,
    },
    {
      title: "A box for the exact number that has no name",
      kind: "bad",
      violates: "field-label",
      code: `import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"

export function Limit({ limit, onChange }: { limit: number; onChange: (limit: number) => void }) {
  return (
    <div>
      <Slider aria-label="Limit" value={limit} onValueChange={onChange} max={50000} step={500} />
      <Input inputMode="numeric" value={limit} onChange={(event) => onChange(Number(event.target.value))} />
    </div>
  )
}`,
    },
  ],
  checks: ["field-label"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme", "rolling-number"],
  lib: ["draw", "plate", "pull", "use-field-value"],
  screen: {
    parts: [
      {
        name: "Slider",
        children: "none",
        events: ["change"],
        props: {
          name: { type: "text", required: true, description: "The key of the value when an action reads the form." },
          value: { type: "number", description: "The number at the start." },
          min: { type: "number", required: true, description: "The lowest number the user can choose." },
          max: { type: "number", required: true, description: "The highest number the user can choose." },
          step: { type: "number", description: "What one press of an arrow key changes it by." },
          marks: {
            type: "list",
            description: "Places on the scale that mean something.",
            of: {
              value: { type: "number", required: true, description: "Where it lies on the scale." },
              label: { type: "text", required: true, maxLength: 20, description: "What it means, in one word." },
            },
          },
        },
      },
    ],
  },
  changelog: [
    {
      version: "0.1.1",
      notes:
        "The names of marks that stand close together are no longer cut. They move apart, or go on in a second row under their own mark. A range in tenths is handed over without crumbs.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

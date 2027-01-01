import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "field",
  title: "Field",
  kind: "component",
  group: "Input",
  version: "0.2.2",
  tier: "free",
  summary: "Connects a form control to its label, description and error message.",
  keywords: ["form", "label", "validation", "error message", "help text", "fieldset", "legend"],
  useWhen: ["A form control needs a visible label.", "A control can show help text or a validation error."],
  avoidWhen: [{ when: "A lone search box has no room for a visible label.", use: "Input with an aria-label." }],
  parts: [
    {
      name: "Field",
      description:
        'Groups the parts and wires their ids. Takes name, invalid, disabled and validate. Use orientation="horizontal" for a Checkbox or Switch.',
    },
    { name: "FieldLabel", description: "The visible name of the control. Clicking it focuses the control." },
    { name: "FieldDescription", description: "Help text, read out together with the control." },
    {
      name: "FieldError",
      description:
        'The error message. Shows when validation fails, or always with match={true}. For a message of your own per problem, use match="valueMissing" or another key of ValidityState. validate returns its message as text. Right after a FieldDescription, it takes its place.',
    },
    {
      name: "FieldFix",
      description:
        'A small button inside FieldError that puts the right value in, when you know it. Name the value on it: "Use ada@example.com". It moves the focus to the control.',
    },
    { name: "FieldItem", description: "One choice of a group: a RadioGroupItem or Checkbox with its FieldLabel." },
    {
      name: "FieldChoices",
      description:
        "The bed around the FieldItems of a group. The whole row can be pressed, and the plate goes to what is chosen. Put it after the FieldLegend.",
    },
    {
      name: "FieldSet",
      description: "Groups related controls. Pass render={<RadioGroup />} to make it the radio group.",
    },
    { name: "FieldLegend", description: "Names the FieldSet. Required in every FieldSet." },
  ],
  variants: [
    { prop: "orientation", value: "vertical", meaning: "Label above the control. The default, for text and lists." },
    { prop: "orientation", value: "horizontal", meaning: "Label beside the control. For a Checkbox or Switch." },
  ],
  accessibility: [
    "The label, description and error are linked to the control automatically. Do not set ids by hand.",
    "An invalid control keeps its color. Always show a FieldError, or nobody sees the problem.",
    "Say in FieldError how to fix the problem, not only that there is one.",
    "Set invalid on the Field when the server rejects the value, and pass match to FieldError.",
  ],
  examples: [
    {
      title: "Field with help text and an error from the server",
      kind: "good",
      code: `import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export function EmailField({ error }: { error?: string }) {
  return (
    <Field name="email" invalid={Boolean(error)}>
      <FieldLabel>Work email</FieldLabel>
      <Input type="email" autoComplete="email" />
      <FieldDescription>We send the invite to this address.</FieldDescription>
      <FieldError match={Boolean(error)}>{error}</FieldError>
    </Field>
  )
}`,
    },
    {
      title: "Field without a label",
      kind: "bad",
      violates: "field-label",
      code: `import { Field, FieldDescription } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export function EmailField() {
  return (
    <Field name="email">
      <Input type="email" />
      <FieldDescription>Work email</FieldDescription>
    </Field>
  )
}`,
    },
    {
      title: "Error text in a palette color",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export function EmailField() {
  return (
    <Field name="email">
      <FieldLabel>Work email</FieldLabel>
      <Input type="email" />
      <p className="text-red-500">Enter an address that contains @.</p>
    </Field>
  )
}`,
    },
    {
      title: "Raw input inside a field",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { Field, FieldLabel } from "@/components/ui/field"

export function EmailField() {
  return (
    <Field name="email">
      <FieldLabel>Work email</FieldLabel>
      <input type="email" />
    </Field>
  )
}`,
    },
  ],
  checks: ["field-label", "no-raw-element", "no-raw-values"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme", "button"],
  screen: {
    parts: [
      {
        name: "Field",
        children: ["Input", "Textarea", "Select", "Checkbox", "RadioGroup", "Switch", "DatePicker"],
        events: [],
        props: {
          label: { type: "text", required: true, maxLength: 80, description: "The name of the control inside." },
          description: { type: "text", maxLength: 200, description: "Help that the user needs before typing." },
        },
      },
    ],
  },
  changelog: [
    { version: "0.2.2", notes: "FieldFix grows when its words need two lines." },
    { version: "0.2.1", notes: "The plate of FieldChoices rises from its bed." },
    {
      version: "0.2.0",
      notes:
        "FieldChoices lays choices on one bed, FieldFix offers the right value, and an error takes the place of the description below the control.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

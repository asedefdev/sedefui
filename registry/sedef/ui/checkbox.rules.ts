import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "checkbox",
  title: "Checkbox",
  kind: "component",
  group: "Input",
  version: "0.2.0",
  tier: "free",
  summary: "Turns one option on or off, or picks any number of items from a list.",
  keywords: ["tick box", "check box", "multi select", "select all", "consent", "agree"],
  useWhen: [
    "The user agrees to something before submitting a form.",
    "The user picks several items, such as rows of a table.",
  ],
  avoidWhen: [
    { when: "The change applies at once, without a save button.", use: "Switch." },
    { when: "The user picks exactly one choice.", use: "Radio Group or Select." },
  ],
  parts: [
    {
      name: "Checkbox",
      description:
        "The box. Use checked and onCheckedChange to control it, and indeterminate for a partly selected list.",
    },
  ],
  variants: [],
  accessibility: [
    "Put it in a horizontal Field with a FieldLabel. The label is part of the click target.",
    "Put a list of them in FieldItems inside FieldChoices, in a FieldSet with a FieldLegend.",
    "In a table row, name it with an aria-label that contains the row's name.",
    "Set indeterminate on the box that selects all when only some rows are selected.",
  ],
  examples: [
    {
      title: "Consent before submitting",
      kind: "good",
      code: `import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldLabel } from "@/components/ui/field"

export function TermsField() {
  return (
    <Field name="terms" orientation="horizontal">
      <Checkbox required />
      <FieldLabel>I accept the terms of use</FieldLabel>
    </Field>
  )
}`,
    },
    {
      title: "Text that is not connected to the box",
      kind: "bad",
      violates: "field-label",
      code: `import { Checkbox } from "@/components/ui/checkbox"

export function TermsField() {
  return <div className="flex gap-2"><Checkbox /> I accept the terms of use</div>
}`,
    },
    {
      title: "Raw checkbox",
      kind: "bad",
      violates: "no-raw-element",
      code: `export function TermsField() {
  return <label><input type="checkbox" /> I accept the terms of use</label>
}`,
    },
  ],
  checks: ["field-label", "no-raw-element"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme"],
  screen: {
    parts: [
      {
        name: "Checkbox",
        children: "none",
        events: [],
        props: {
          name: { type: "text", required: true, description: "The key of the value when an action reads the form." },
          checked: { type: "boolean", description: "Whether it is on at the start." },
        },
      },
    ],
  },
  changelog: [
    { version: "0.2.0", notes: "The tick is drawn. In FieldChoices, the whole row can be pressed." },
    { version: "0.1.0", notes: "First version." },
  ],
})

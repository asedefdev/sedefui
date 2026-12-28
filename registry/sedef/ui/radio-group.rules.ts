import { defineItem } from "@sedef/rules"

const imports = `import { Field, FieldChoices, FieldItem, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"`

export default defineItem({
  name: "radio-group",
  title: "Radio Group",
  kind: "component",
  group: "Input",
  version: "0.2.0",
  tier: "free",
  summary: "Picks exactly one of a few choices that are all visible.",
  keywords: ["radio button", "option", "single choice", "pick one"],
  useWhen: ["There are two to five choices and comparing them helps.", "Each choice needs a line of explanation."],
  avoidWhen: [
    { when: "There are six choices or more.", use: "Select, or Combobox when there are more than fifteen." },
    { when: "The choice is only on or off.", use: "Checkbox or Switch." },
  ],
  parts: [
    {
      name: "RadioGroup",
      description:
        "Holds the value. Control it with value and onValueChange. Pass it to FieldSet as render, so the legend names it.",
    },
    {
      name: "RadioGroupItem",
      description: "One round button. Put it in a FieldItem with a FieldLabel, and the items in FieldChoices.",
    },
  ],
  variants: [],
  accessibility: [
    "Name the group with FieldLegend and each choice with FieldLabel.",
    "Preselect the safest or most common choice when there is one.",
    "Arrow keys move the selection, so picking a choice must not submit or navigate.",
  ],
  examples: [
    {
      title: "Role with an explanation",
      kind: "good",
      code: `import { Field, FieldChoices, FieldDescription, FieldItem, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

export function RoleField() {
  return (
    <Field name="role">
      <FieldSet render={<RadioGroup defaultValue="viewer" />}>
        <FieldLegend>Role</FieldLegend>
        <FieldChoices>
          <FieldItem>
            <RadioGroupItem value="viewer" />
            <FieldLabel>Viewer</FieldLabel>
            <FieldDescription>Reads pages.</FieldDescription>
          </FieldItem>
          <FieldItem>
            <RadioGroupItem value="editor" />
            <FieldLabel>Editor</FieldLabel>
            <FieldDescription>Reads and changes pages.</FieldDescription>
          </FieldItem>
        </FieldChoices>
      </FieldSet>
    </Field>
  )
}`,
    },
    {
      title: "Group without a name",
      kind: "bad",
      violates: "field-label",
      code: `${imports}

export function RoleField() {
  return (
    <Field name="role">
      <FieldSet render={<RadioGroup defaultValue="viewer" />}>
        <FieldChoices>
          <FieldItem><RadioGroupItem value="viewer" /><FieldLabel>Viewer</FieldLabel></FieldItem>
          <FieldItem><RadioGroupItem value="editor" /><FieldLabel>Editor</FieldLabel></FieldItem>
        </FieldChoices>
      </FieldSet>
    </Field>
  )
}`,
    },
  ],
  checks: ["field-label", "no-raw-element"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme"],
  screen: {
    parts: [
      {
        name: "RadioGroup",
        children: "none",
        events: [],
        props: {
          name: { type: "text", required: true, description: "The key of the value when an action reads the form." },
          options: {
            type: "list",
            required: true,
            description: "What the user can choose.",
            of: {
              value: { type: "text", required: true, description: "The stored value." },
              label: { type: "text", required: true, description: "What the user reads." },
            },
          },
          value: { type: "text", description: "The chosen value at the start." },
          required: { type: "boolean", description: "Whether the user has to fill it in." },
        },
      },
    ],
  },
  changelog: [
    { version: "0.2.0", notes: "In FieldChoices, a plate goes to the chosen row, and the whole row can be pressed." },
    { version: "0.1.0", notes: "First version." },
  ],
})

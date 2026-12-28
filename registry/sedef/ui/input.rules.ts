import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "input",
  title: "Input",
  kind: "component",
  group: "Input",
  version: "0.2.0",
  tier: "free",
  summary: "Takes a single line of text, an email address or a password.",
  keywords: ["textbox", "text field", "search box", "email", "password"],
  useWhen: ["The user types a short, free-form value.", "A list or table needs a search box."],
  avoidWhen: [
    { when: "The value comes from a short known list.", use: "Select or Radio Group, so the user cannot mistype it." },
    { when: "The text can take more than one line.", use: "Textarea." },
    { when: "The value is an amount or a count.", use: "Number Field." },
    { when: "The user gives several values.", use: "Values Input." },
  ],
  parts: [
    {
      name: "Input",
      description:
        "The text control. Place it inside a Field to get its label, description and error. Takes the props of an input element, such as value and onChange.",
    },
  ],
  variants: [],
  accessibility: [
    "Every input needs a label. Use FieldLabel, or aria-label when no visible label fits.",
    "Set type and autoComplete so browsers and password managers can help.",
    "Do not use placeholder text as the label. It disappears while typing.",
  ],
  examples: [
    {
      title: "Labelled input",
      kind: "good",
      code: `import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export function EmailField() {
  return (
    <Field name="email">
      <FieldLabel>Work email</FieldLabel>
      <Input type="email" autoComplete="email" />
    </Field>
  )
}`,
    },
    {
      title: "Search box without a visible label",
      kind: "good",
      code: `import { Input } from "@/components/ui/input"

export function Search() {
  return <Input type="search" aria-label="Search members" />
}`,
    },
    {
      title: "Placeholder used as the label",
      kind: "bad",
      violates: "field-label",
      code: `import { Input } from "@/components/ui/input"

export function EmailField() {
  return <Input type="email" placeholder="Work email" />
}`,
    },
    {
      title: "Raw input element",
      kind: "bad",
      violates: "no-raw-element",
      code: `export function EmailField() {
  return <input type="email" aria-label="Work email" />
}`,
    },
    {
      title: "Fixed width in pixels",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Input } from "@/components/ui/input"

export function Search() {
  return <Input type="search" aria-label="Search members" className="w-[237px]" />
}`,
    },
  ],
  checks: ["field-label", "no-raw-element", "no-raw-values"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme"],
  screen: {
    parts: [
      {
        name: "Input",
        children: "none",
        events: [],
        props: {
          name: { type: "text", required: true, description: "The key of the value when an action reads the form." },
          kind: {
            type: "choice",
            options: ["text", "email", "tel", "url", "number"],
            description: "What the user types. It picks the keyboard on a phone.",
          },
          placeholder: { type: "text", maxLength: 60, description: "An example of a value, not the label." },
          value: { type: "text", description: "The value at the start." },
          required: { type: "boolean", description: "Whether the user has to fill it in." },
        },
      },
    ],
  },
  changelog: [
    { version: "0.2.0", notes: "In use, the bed turns to a plate and rises. An error no longer colors the field." },
    { version: "0.1.1", notes: "The rules name Number Field and Values Input." },
    { version: "0.1.0", notes: "First version." },
  ],
})

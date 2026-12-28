import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "values-input",
  title: "Values Input",
  kind: "component",
  group: "Input",
  version: "0.2.0",
  tier: "free",
  summary: "Many values in one field. A whole list can be pasted, and what is mistyped is not lost.",
  keywords: [
    "tags",
    "tag input",
    "chips",
    "tokens",
    "multi value",
    "email list",
    "recipients",
    "invite",
    "keywords",
    "labels",
    "paste list",
  ],
  useWhen: [
    "The user gives several values that no list knows, such as addresses, codes or tags.",
    "People paste a column from a table or a mail.",
  ],
  avoidWhen: [
    { when: "The values come from a known list.", use: "Combobox with multiple." },
    { when: "One value is enough.", use: "Input." },
    { when: "The addresses are people who come into the team.", use: "Invite." },
  ],
  parts: [
    {
      name: "ValuesInput",
      description:
        "The whole field. Type, or paste a list. The place to type moves between the values with the arrow keys, a click on a value opens it where it lies, and a value that is there already is not added twice: light passes over it. isValid marks values that cannot be used.",
    },
  ],
  variants: [],
  accessibility: [
    "Name it with FieldLabel, or pass aria-label.",
    "Backspace in front of a value opens it again, so everything works without a mouse.",
    'Say what onNote tells in an element with role="status": what was added, what was there already.',
    "With isValid, pass invalidLabel, and say how many are wrong next to the field. Color and an icon are not enough.",
    "Check every value on the server too. The form also sends those that are marked.",
  ],
  examples: [
    {
      title: "Who gets the report",
      kind: "good",
      code: `import { useState } from "react"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { ValuesInput } from "@/components/ui/values-input"

const isMail = (text: string) => /^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(text)

export function Recipients() {
  const [people, setPeople] = useState<string[]>([])
  const wrong = people.filter((one) => !isMail(one)).length
  return (
    <Field name="people" invalid={wrong > 0}>
      <FieldLabel>Who gets it</FieldLabel>
      <ValuesInput
        value={people} onValueChange={setPeople} separator={/[\\s,;]+/} inputMode="email"
        isValid={isMail} invalidLabel="not complete" removeLabel={(one) => \`Remove \${one}\`} editLabel={(one) => \`Change \${one}\`}
      />
      <FieldError match={wrong > 0}>{wrong} not complete. Tap to fix.</FieldError>
    </Field>
  )
}`,
    },
    {
      title: "Placeholder used as the label",
      kind: "bad",
      violates: "field-label",
      code: `import { ValuesInput } from "@/components/ui/values-input"

export function Tags() {
  return <ValuesInput placeholder="Tags" removeLabel={(one) => \`Remove \${one}\`} editLabel={(one) => \`Change \${one}\`} />
}`,
    },
  ],
  checks: ["field-label"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme"],
  lib: ["use-field-value"],
  screen: {
    parts: [
      {
        name: "ValuesInput",
        children: "none",
        events: ["change"],
        props: {
          name: { type: "text", required: true, description: "The key of the values when an action reads the form." },
          placeholder: { type: "text", maxLength: 60, description: "What to type, while the field is empty." },
          values: {
            type: "list",
            description: "The values at the start.",
            of: { value: { type: "text", required: true, maxLength: 200, description: "One value." } },
          },
        },
      },
    ],
  },
  changelog: [
    { version: "0.2.0", notes: "In use, the bed turns to a plate and rises. An error no longer colors the field." },
    { version: "0.1.0", notes: "First version." },
  ],
})

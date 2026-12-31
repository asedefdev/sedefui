import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "textarea",
  title: "Textarea",
  kind: "component",
  group: "Input",
  version: "0.2.1",
  tier: "free",
  summary: "Takes text of more than one line and grows with it.",
  keywords: ["multiline", "text area", "comment", "message", "note", "long text"],
  useWhen: ["The user writes a comment, a note or a description."],
  avoidWhen: [{ when: "The value fits on one line, such as a name.", use: "Input." }],
  parts: [
    {
      name: "Textarea",
      description: "The text control. It grows up to a limit and then scrolls. Set rows for a taller start.",
    },
  ],
  variants: [],
  accessibility: [
    "Every textarea needs a label. Use FieldLabel, or aria-label when no visible label fits.",
    "State a length limit in FieldDescription before the user starts typing.",
  ],
  examples: [
    {
      title: "Comment with a limit",
      kind: "good",
      code: `import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"

export function CommentField() {
  return (
    <Field name="comment">
      <FieldLabel>Comment</FieldLabel>
      <Textarea maxLength={500} />
      <FieldDescription>Up to 500 characters.</FieldDescription>
    </Field>
  )
}`,
    },
    {
      title: "Placeholder used as the label",
      kind: "bad",
      violates: "field-label",
      code: `import { Textarea } from "@/components/ui/textarea"

export function CommentField() {
  return <Textarea placeholder="Comment" />
}`,
    },
    {
      title: "Raw textarea element",
      kind: "bad",
      violates: "no-raw-element",
      code: `export function CommentField() {
  return <textarea aria-label="Comment" />
}`,
    },
  ],
  checks: ["field-label", "no-raw-element"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme"],
  screen: {
    parts: [
      {
        name: "Textarea",
        children: "none",
        events: [],
        props: {
          name: { type: "text", required: true, description: "The key of the value when an action reads the form." },
          placeholder: { type: "text", maxLength: 60, description: "An example of a value, not the label." },
          value: { type: "text", description: "The value at the start." },
          required: { type: "boolean", description: "Whether the user has to fill it in." },
        },
      },
    ],
  },
  changelog: [
    {
      version: "0.2.1",
      notes: "rows makes it start taller, as it says. It had no effect before, so look at the fields where you set it.",
    },
    {
      version: "0.2.0",
      notes:
        "In use, the bed turns to a plate and rises. An error no longer colors the field. It grows by itself, so its corner no longer pulls.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

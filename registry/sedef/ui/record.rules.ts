import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "record",
  title: "Record",
  kind: "component",
  group: "Data",
  version: "0.1.0",
  tier: "free",
  summary:
    "All fields of a record. Reading and writing happen in the same place, in the same size. Empty ones wait together, by name.",
  keywords: [
    "detail view",
    "details",
    "description list",
    "key value",
    "inline edit",
    "properties",
    "attributes",
    "customer details",
    "edit in place",
  ],
  useWhen: [
    "A page shows one customer, supplier, order or person with many facts about it.",
    "People correct one value at a time, and should not have to open a form for that.",
  ],
  avoidWhen: [
    { when: "Something new is made, or several values only make sense together.", use: "Field, inside a form." },
    { when: "Many records stand below each other.", use: "Data Table or Grid." },
    { when: "A program has read the values from a paper, and a person checks them.", use: "Document Check." },
    { when: "One value should show where it comes from, inside a form.", use: "Field Origin." },
  ],
  parts: [
    {
      name: "RecordFields",
      description:
        "The fields and, below them, the empty ones by name. onSave gets one value when somebody leaves its field or presses Enter. Keep the new value at once, and put it back with an error if it could not be saved.",
    },
  ],
  variants: [
    { prop: "fields[].source", value: "text", meaning: "The value belongs to another system. It can only be read." },
    { prop: "fields[].by", value: "text", meaning: "Who changed it last. It shows when the field is touched." },
    { prop: "fields[].agent", value: "true", meaning: "An agent wrote it. Give by as well." },
    { prop: "fields[].wide", value: "true", meaning: "It has the whole width." },
    {
      prop: "fields[].long",
      value: "true",
      meaning: "It has several lines. Enter begins a new one, and leaving the field saves.",
    },
    { prop: "fields[].error", value: "text", meaning: "Why the last value was not taken. Nothing moves for it." },
    {
      prop: "fields[].control",
      value: "function",
      meaning: "A field of your own, such as a Select or a Date Picker. It gets the id for its name.",
    },
    { prop: "onSave", value: "left out", meaning: "Everything can only be read." },
  ],
  accessibility: [
    "Every value is a field with its name as the label, so it can be found and changed with the keyboard alone.",
    "Enter saves, Escape puts the old value back. Leaving a field saves too.",
    "Who changed it last is the description of the field, and is read out with it.",
    "An empty field that is left empty goes back to the others, and the focus goes along.",
    "Name the record with label, so that people hear whose fields these are.",
  ],
  examples: [
    {
      title: "A supplier",
      kind: "good",
      code: `import { RecordFields, type RecordField, type RecordLabels } from "@/components/ui/record"

const labels: RecordLabels = {
  empty: (count) => \`\${count} empty\`, full: "Every field is filled", hint: "Write here", source: (name) => \`from \${name}\`,
}

export function Supplier({ name, fields, save }: { name: string; fields: RecordField[]; save: (id: string, value: string) => void }) {
  return <RecordFields label={name} fields={fields} onSave={save} locale="en-GB" labels={labels} />
}`,
    },
    {
      title: "A raw list for a choice",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { RecordFields, type RecordLabels } from "@/components/ui/record"

export function Supplier({ labels }: { labels: RecordLabels }) {
  return (
    <RecordFields label="Supplier" locale="en-GB" labels={labels} fields={[
      { id: "terms", name: "Terms", value: "30 days", control: (id) => <select id={id}><option>30 days</option></select> },
    ]} />
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["rolling-number", "theme"],
  screen: {
    parts: [
      {
        name: "RecordFields",
        children: "none",
        events: [],
        props: {
          source: {
            type: "source",
            required: true,
            description: "The record. The app knows its fields, and what this person may change.",
          },
          fields: {
            type: "list",
            description: "The fields to show, in order. All of them when left out.",
            of: { id: { type: "text", required: true, description: "The id of a field." } },
          },
        },
      },
    ],
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

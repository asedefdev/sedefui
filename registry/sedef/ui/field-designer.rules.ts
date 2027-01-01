import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "field-designer",
  title: "Field Designer",
  kind: "component",
  group: "Build",
  version: "0.1.3",
  tier: "pro",
  summary:
    "A new field, tried on the records that are already there. What does not fit is counted before anything changes.",
  keywords: [
    "custom field",
    "add column",
    "field type",
    "change type",
    "data type",
    "convert text to date",
    "schema editor",
    "property",
    "migration",
  ],
  useWhen: [
    "People add a field to records that exist, and its values stand somewhere as text.",
    "The kind of a field changes, and somebody has to know what would be lost.",
  ],
  avoidWhen: [
    { when: "There are no records yet.", use: "A Dialog with a name and a Select." },
    { when: "A file is read into fields that exist.", use: "Column Match." },
    { when: "The values of one field are only looked at.", use: "Column Profile." },
    { when: "The field is worked out from others.", use: "Formula." },
  ],
  parts: [
    {
      name: "FieldDesigner",
      description:
        "A new field, tried on the records that are already there. What does not fit is counted before anything is changed.",
    },
  ],
  variants: [
    {
      prop: "trial",
      value: "tryField(records, value)",
      meaning: "What became of the records. With many of them the server counts, and sends the same.",
    },
    {
      prop: "trial",
      value: "undefined",
      meaning: "Still being tried. Three dots stand there, and never an old number.",
    },
    {
      prop: "proposal",
      value: "{ text, change }",
      meaning: "An agent found something that makes more of them fit. It is done only on a press.",
    },
    { prop: "added", value: "true", meaning: "The field is there. It can be taken back, and not be changed." },
  ],
  accessibility: [
    "The kinds are radio buttons, and the arrow keys go through them.",
    "The two colours of the bar are also two numbers with words, and each value that does not fit says why.",
    "The line at the end is read out when the field was added or taken back.",
    "Keep what was written before. A field that cannot be taken back needs a Confirm.",
  ],
  examples: [
    {
      title: "A delivery date made of notes",
      kind: "good",
      code: `import * as React from "react"
import { FieldDesigner, type FieldDesignerLabels, type FieldDraft } from "@/components/ui/field-designer"
import { tryField } from "@/lib/read-values"

export function DeliveryDate({ notes, labels, save }: { notes: { id: string; name: string; value: string }[]; labels: FieldDesignerLabels; save: (field?: FieldDraft) => void }) {
  const [value, setValue] = React.useState<FieldDraft>({ name: "Delivery date", kind: "date", dayFirst: true, words: false, comma: true, rest: "empty" })
  const [isAdded, setAdded] = React.useState(false)
  const trial = React.useMemo(() => tryField(notes, value, { locales: ["en", "de"] }), [notes, value])
  return (
    <FieldDesigner
      value={value}
      onValueChange={setValue}
      trial={trial}
      added={isAdded}
      onAdd={() => { setAdded(true); save(value) }}
      onTakeBack={() => { setAdded(false); save() }}
      note={isAdded ? "It is in every order now." : "Nothing is changed until you add it."}
      locale="en-GB"
      labels={labels}
    />
  )
}`,
    },
    {
      title: "A raw field for the name",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { FieldDesigner, type FieldDesignerProps } from "@/components/ui/field-designer"

export function DeliveryDate(props: FieldDesignerProps) {
  return (
    <div>
      <input value={props.value.name} onChange={(event) => props.onValueChange({ ...props.value, name: event.target.value })} />
      <FieldDesigner {...props} />
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["button", "field", "input", "rolling-number", "segmented-control", "switch", "theme"],
  lib: ["names", "plate", "read-values", "time"],
  screen: { unavailable: "It changes every record. An agent may propose the field, and a person adds it." },
  changelog: [
    {
      version: "0.1.3",
      notes: "With very large text on a phone, the two counts stand below each other instead of being cut.",
    },

    { version: "0.1.2", notes: "On a phone with much larger text, its buttons stay on the screen." },
    {
      version: "0.1.1",
      notes: 'Months that begin with the same letters are told apart, such as "juin" and "juillet".',
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

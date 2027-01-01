import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "merge-records",
  title: "Merge Records",
  kind: "component",
  group: "Data",
  version: "0.1.2",
  tier: "pro",
  summary:
    "Records that are the same thing. Only where they differ is there something to choose, and what comes out stands beside it.",
  keywords: [
    "duplicates",
    "deduplicate",
    "merge duplicates",
    "golden record",
    "master data",
    "conflict resolution",
    "combine contacts",
    "same customer twice",
  ],
  useWhen: [
    "The same supplier, customer or person is there twice or more.",
    "Two systems know the same thing in different words, and a person decides which is right.",
  ],
  avoidWhen: [
    { when: "Two states of one text are compared.", use: "Versions." },
    { when: "A new value meets an old one in a single field.", use: "Field Origin." },
    { when: "Many pairs wait, and each is only a yes or a no.", use: "Decision Card." },
  ],
  parts: [
    {
      name: "MergeRecords",
      description:
        "The records beside each other, what comes out, and the button. Give only the fields that differ, and the number of the others as same. onMerge gets the whole choice.",
    },
  ],
  variants: [
    {
      prop: "value",
      value: "a field left out",
      meaning: "It comes from the first record that has a value. So put the record you trust most first.",
    },
    { prop: "merged", value: "true", meaning: "They are one now. The choice rests, and the button undoes it." },
    { prop: "onUndo", value: "left out", meaning: "There is no way back. Say so in note before, not after." },
    { prop: "pending", value: "true", meaning: "It is being merged or undone." },
  ],
  accessibility: [
    "Every field is a radio group with its name. The arrow keys choose the record it comes from.",
    "What comes out is a list of terms, so it can be read alone.",
    "The name of a record is a button that takes everything it has. Its label says so.",
    "Say in note what moves along, such as invoices, and until when it can be undone.",
    "A value that is missing is said in words and cannot be chosen. In a narrow place, where the values stand one below the other, it is left out.",
  ],
  examples: [
    {
      title: "One supplier that is there twice",
      kind: "good",
      code: `import * as React from "react"
import { MergeRecords, type MergeChoice, type MergedRecord, type MergeField, type MergeRecordsLabels } from "@/components/ui/merge-records"

const labels: MergeRecordsLabels = {
  differ: (count, same) => \`\${count} fields differ, \${same} are the same\`, takeAll: (name) => \`Take everything from \${name}\`, empty: "empty",
  result: "What will be left", merged: "Merged into one", from: (count, records) => \`from \${count} \${records === 1 ? "record" : "records"}\`,
  action: (count) => \`Merge \${count} into 1\`, undo: "Undo",
}

export function SameSupplier({ records, fields, merge }: { records: MergedRecord[]; fields: MergeField[]; merge: (choice: MergeChoice) => void }) {
  const [value, setValue] = React.useState<MergeChoice>({})
  return (
    <MergeRecords
      label="Marmara Seramik" records={records} fields={fields} same={9} value={value} onValueChange={setValue} onMerge={merge}
      note="42 invoices move along. It can be undone for 30 days." locale="en-GB" labels={labels}
    />
  )
}`,
    },
    {
      title: "Two more main buttons",
      kind: "bad",
      violates: "single-primary",
      code: `import { Button } from "@/components/ui/button"
import { MergeRecords, type MergeRecordsProps } from "@/components/ui/merge-records"

export function SameSupplier({ skip, next, ...props }: MergeRecordsProps & { skip: () => void; next: () => void }) {
  return (
    <section>
      <MergeRecords {...props} />
      <Button onClick={skip}>They are not the same</Button>
      <Button onClick={next}>Next pair</Button>
    </section>
  )
}`,
    },
  ],
  checks: ["single-primary"],
  dependencies: ["cn"],
  registryDependencies: ["button", "rolling-number", "theme"],
  lib: ["plate", "rove"],
  screen: {
    unavailable: "A person decides which records are one. An agent names the pairs, and opens the screen for them.",
  },
  changelog: [
    { version: "0.1.2", notes: "On a phone with much larger text, its buttons stay on the screen." },
    {
      version: "0.1.1",
      notes:
        "In a narrow place, such as on a phone, the values of a field stand one below the other and each says from which record it is. Three or four records fit without scrolling sideways, and nothing is cut.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

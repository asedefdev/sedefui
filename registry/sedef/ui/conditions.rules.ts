import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "conditions",
  title: "Conditions",
  kind: "component",
  group: "Data",
  version: "0.1.1",
  tier: "pro",
  summary: "A filter that reads as a sentence. Each line says how many records are left after it.",
  keywords: [
    "query builder",
    "advanced filter",
    "filter builder",
    "rule builder",
    "segment",
    "audience",
    "and or",
    "where clause",
    "criteria",
  ],
  useWhen: [
    "People narrow a large list with several conditions, some of them joined with or.",
    "Somebody has to understand later why a record is in the list, such as for an audit or a rule.",
  ],
  avoidWhen: [
    { when: "One or two filters are enough.", use: "Filter Bar." },
    { when: "People know a word that is in the record.", use: "Input as a search field." },
    { when: "The filter was made once and is only chosen now.", use: "Saved Views." },
  ],
  parts: [
    {
      name: "Conditions",
      description:
        "The whole sentence. value holds the lines, fields what they can be about, and left how many records remain after each. Count on the server for large lists, or with countConditions from lib/conditions for records that are in the browser.",
    },
  ],
  variants: [
    { prop: "fields[].kind", value: '"number"', meaning: "Above or below a number, which is pulled or typed." },
    { prop: "fields[].kind", value: '"choice"', meaning: "Is or is not one of some values." },
    {
      prop: "value[].or",
      value: "true",
      meaning: "Joined with or to the line before. Such lines stand a little further in.",
    },
    {
      prop: "value[].proposed",
      value: "true",
      meaning: "An agent added it. It is marked until a person keeps it or changes something in it.",
    },
    {
      prop: "left[id]",
      value: "left out",
      meaning: "Still being counted. Three dots stand there, never an old number.",
    },
  ],
  accessibility: [
    "Every word that can change is a button, and the lines are a list, so the sentence can be read and changed in order.",
    "The grip moves a line with the arrow keys, and keeps the focus.",
    "The last number is read out when it changes.",
    "Give each field a word, so that the sentence also sounds like one in your language.",
    "What an agent added is said in words, not only by its mark.",
  ],
  examples: [
    {
      title: "Invoices that somebody has to look at",
      kind: "good",
      code: `import * as React from "react"
import { Conditions, type Condition, type ConditionField, type ConditionsLabels } from "@/components/ui/conditions"
import { countConditions } from "@/lib/conditions"

const labels: ConditionsLabels = {
  show: "Show invoices", where: "where", without: "without any condition", total: (count) => \`\${count} in all\`, left: "invoices left",
  if: "if", and: "and", or: "or", joined: (word) => \`Joined with \${word}. Press to change.\`,
  above: "is above", below: "is below", is: "is", not: "is not", any: "anything", byAgent: "added by your agent", keep: "Keep it",
  move: (name) => \`Move \${name}\`, remove: (name) => \`Remove \${name}\`, add: "Add a condition",
}
const fields: ConditionField[] = [
  { id: "amount", name: "Amount", word: "amount", kind: "number", min: 0, max: 100000, step: 1000 },
  { id: "state", name: "State", word: "state", kind: "choice", options: [{ value: "open", name: "Open" }, { value: "disputed", name: "Disputed" }] },
]

export function InvoiceConditions({ invoices }: { invoices: object[] }) {
  const [value, setValue] = React.useState<Condition[]>([{ id: "c1", field: "state", how: "is", value: ["open"] }])
  const left = React.useMemo(() => countConditions(invoices, value), [invoices, value])
  return <Conditions fields={fields} value={value} onValueChange={setValue} total={invoices.length} left={left} locale="en-GB" labels={labels} />
}`,
    },
    {
      title: "A raw button that empties it",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { Conditions, type ConditionsProps } from "@/components/ui/conditions"

export function InvoiceConditions(props: ConditionsProps) {
  return (
    <div>
      <Conditions {...props} />
      <button onClick={() => props.onValueChange([])}>Clear</button>
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["button", "dropdown-menu", "filter-bar", "number-field", "popover", "rolling-number", "theme"],
  lib: ["conditions", "reorder"],
  screen: {
    unavailable: "An agent puts conditions into the list that a person has open. It does not draw the sentence.",
  },
  changelog: [
    {
      version: "0.1.1",
      notes: "On a phone with much larger text, its buttons go on in a second line instead of reaching past the edge.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

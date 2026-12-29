import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "worked-answer",
  title: "Worked Answer",
  kind: "component",
  group: "Agent",
  version: "0.1.0",
  tier: "pro",
  summary:
    "An answer with its table and the way it was found. A word that was taken wrongly is put right inside the question.",
  keywords: [
    "natural language query",
    "ask your data",
    "question answering",
    "text to sql",
    "explain the answer",
    "calculation steps",
    "ranking",
    "analytics assistant",
    "top list",
  ],
  useWhen: [
    "People ask a question in their own words, and the answer is a number.",
    "A word in the question can be meant in several ways, such as late or best.",
    "People have to be able to check how a number was found.",
  ],
  avoidWhen: [
    { when: "The answer comes from texts, with the places it was read in.", use: "Sourced Answer." },
    { when: "A number changed, and people ask why.", use: "Number Story." },
    { when: "People look around in the data themselves.", use: "Filter Bar with a Data Table." },
  ],
  parts: [
    {
      name: "WorkedAnswer",
      description:
        "The question, the answer in one number, the table behind it, and the steps from all records to those that count.",
    },
    {
      name: "WorkedAnswerTerm",
      description: "A word of the question that can be meant in another way. It is put right where it stands.",
    },
  ],
  variants: [
    {
      prop: "question",
      value: "a sentence",
      meaning:
        "Write it out in the language of the person, with a WorkedAnswerTerm where a word can be meant in another way. The person never has to ask again.",
    },
    {
      prop: "rows",
      value: "about 7",
      meaning:
        "The best ones, in order. Work them out on the server, however many records there are, and say in rest what is not in the table.",
    },
    {
      prop: "steps",
      value: "from all to those that count",
      meaning:
        "Each step says how many records were left, also those that were left out because something was missing.",
    },
    {
      prop: "pending",
      value: "true",
      meaning: "It is worked out again. The old answer stays, pale, until the new one is there.",
    },
  ],
  accessibility: [
    "A word of the question opens a list with the meanings. The arrow keys go through them.",
    "The answer is read out when it changes.",
    "The rows are radio buttons, and the records of the chosen one stand beside them.",
  ],
  examples: [
    {
      title: "Which supplier was late most often",
      kind: "good",
      code: `import * as React from "react"
import { WorkedAnswer, type WorkedAnswerLabels, type WorkedAnswerProps, WorkedAnswerTerm } from "@/components/ui/worked-answer"

const meanings = [
  { value: "any", name: "late", text: "came after the promised day" },
  { value: "week", name: "a week late", text: "came seven days after it or more" },
]
const labels: WorkedAnswerLabels = {
  rows: "Suppliers",
  steps: "How it was found",
  records: (row) => \`The worst of \${row}\`,
  noRecord: "nothing more",
  empty: "No delivery was late",
}

export function LateSuppliers({ late, ask, result, isWorking }: {
  late: string
  ask: (late: string) => void
  result: Pick<WorkedAnswerProps, "answer" | "title" | "note" | "rows" | "steps"> & { records: Record<string, WorkedAnswerProps["records"]> }
  isWorking: boolean
}) {
  const [chosen, setChosen] = React.useState<string>()
  const row = chosen ?? result.rows[0]?.id
  return (
    <WorkedAnswer
      question={<>Which supplier was <WorkedAnswerTerm label="What did you mean by late?" options={meanings} value={late} onValueChange={ask} /> most often?</>}
      {...result}
      records={row ? (result.records[row] ?? []) : []}
      value={row}
      onValueChange={setChosen}
      pending={isWorking}
      labels={labels}
    />
  )
}`,
    },
    {
      title: "A choice that does not look like the others",
      kind: "bad",
      violates: "no-raw-element",
      code: `export function Meaning({ value, choose }: { value: string; choose: (value: string) => void }) {
  return (
    <select value={value} onChange={(event) => choose(event.target.value)}>
      <option value="any">late</option>
      <option value="week">a week late</option>
    </select>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["popover", "theme"],
  lib: ["plate", "rove"],
  screen: { unavailable: "The answer is worked out by the app. An agent must not write the numbers itself." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

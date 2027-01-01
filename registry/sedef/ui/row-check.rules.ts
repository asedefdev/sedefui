import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "row-check",
  title: "Row Check",
  kind: "component",
  group: "Data",
  version: "0.1.2",
  tier: "pro",
  summary:
    "Out of a whole file only the rows that need a person, as one question for all rows that share it. Both answers stand side by side in every row before one is chosen.",
  keywords: [
    "import review",
    "data cleaning",
    "validation",
    "duplicates",
    "conflicts",
    "bulk import",
    "exceptions",
    "human in the loop",
    "ambiguous rows",
  ],
  useWhen: [
    "An agent or a program has read many rows, and some can be understood in two ways.",
    "Many rows share the same doubt, so that one answer settles them.",
  ],
  avoidWhen: [
    { when: "It is not known yet which column is what.", use: "Column Match, before this." },
    {
      when: "Every single value has to be looked at.",
      use: "Document Check for a document, or Paste Table for rows that are typed.",
    },
    { when: "Known records change, and only a yes is needed.", use: "Impact Preview." },
    { when: "There is one question, about one thing.", use: "Decision Card." },
  ],
  parts: [
    {
      name: "RowCheck",
      description:
        "The questions, where in the file their rows are, and the rows of the chosen question. onAnswer gives the chosen side and the rows that go the other way. Put the button that takes the rows below it, with their number.",
    },
  ],
  variants: [
    {
      prop: "questions[].guess",
      value: "0 or 1",
      meaning: "What the agent would choose. It is marked, never chosen for the person.",
    },
    { prop: "questions[].why", value: "text", meaning: "What speaks for it. Always give it together with guess." },
    {
      prop: "questions[].count",
      value: "more than rows",
      meaning: "Only the first rows are shown, and a line says how many more follow the answer.",
    },
    {
      prop: "answers[id].except",
      value: "row ids",
      meaning: "These rows go the other way. A click on the other value in a row puts it there.",
    },
  ],
  accessibility: [
    "The questions are tabs: the arrow keys move between them. The two answers are a radio group.",
    "The value in each row is a button that says whether it is chosen, with the row and what the file says in its name.",
    "The picture of the whole file is read out as one sentence.",
    "Start without an answer. A person who has not looked has not decided.",
  ],
  examples: [
    {
      title: "Day or month first",
      kind: "good",
      code: `import * as React from "react"
import { Button } from "@/components/ui/button"
import { RowCheck, type CheckAnswer, type CheckQuestion, type RowCheckLabels } from "@/components/ui/row-check"

const labels: RowCheckLabels = {
  open: (count) => \`\${count} rows need you\`, done: "Nothing needs you any more", total: (count) => \`of \${count} in the file\`, places: (count) => \`Where in the file the \${count} open rows are\`,
  questions: "Questions", rows: "Rows", count: (count) => \`\${count} rows\`, more: (count) => \`and \${count} more\`, guess: "my guess", next: "Next question",
}
const questions: CheckQuestion[] = [
  {
    id: "date", title: "Day or month first?", ask: "“3.4.26” can be read in two ways", why: "In the other rows the day comes first.", options: ["Day first", "Month first"], guess: 0, count: 38,
    rows: [{ id: "24", row: 24, title: "Box 40×30×30", from: "3.4.26", to: ["3 April", "4 March"] }, { id: "56", row: 56, title: "Clear tape", from: "5.4.26", to: ["5 April", "4 May"] }],
  },
]

export function PriceRows({ onTake }: { onTake: (answers: Record<string, CheckAnswer | undefined>) => void }) {
  const [answers, setAnswers] = React.useState<Record<string, CheckAnswer | undefined>>({})
  return (
    <div className="flex flex-col items-end gap-4">
      <RowCheck className="w-full" total={1248} questions={questions} answers={answers} onAnswer={(id, answer) => setAnswers({ ...answers, [id]: answer })} locale="en-GB" labels={labels} />
      <Button onClick={() => onTake(answers)}>{answers.date ? "Bring in 1,248 rows" : "Bring in 1,210 rows"}</Button>
    </div>
  )
}`,
    },
    {
      title: "An alarm for every question",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { RowCheck, type CheckQuestion, type RowCheckLabels } from "@/components/ui/row-check"

export function PriceRows({ questions, labels }: { questions: CheckQuestion[]; labels: RowCheckLabels }) {
  return <RowCheck className="bg-red-100 text-[15px]" total={1248} questions={questions} answers={{}} onAnswer={() => {}} locale="en-GB" labels={labels} />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "button", "rolling-number"],
  screen: {
    unavailable:
      "The rows belong to a file in the app. An agent hands its questions to the app, which shows them here, and never answers them itself.",
  },
  changelog: [
    { version: "0.1.2", notes: "The two answers stay on the screen when text is much larger." },
    { version: "0.1.1", notes: "On a phone the question has the whole width to itself." },
    { version: "0.1.0", notes: "First version." },
  ],
})

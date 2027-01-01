import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "query-editor",
  title: "Query Editor",
  kind: "component",
  group: "Data",
  version: "0.1.2",
  tier: "pro",
  summary:
    "A question to the data, in the language of the database. Names are completed, and how much it reads is said before it runs. What would change something has to be confirmed.",
  keywords: [
    "sql editor",
    "database query",
    "query console",
    "sql",
    "code editor",
    "ad hoc query",
    "query plan",
    "text to sql",
    "data exploration",
  ],
  useWhen: [
    "Somebody who knows the tables asks the data directly.",
    "An agent wrote a query, and a person has to see what it asks before it runs.",
  ],
  avoidWhen: [
    { when: "People pick conditions and do not write a language.", use: "Conditions or Filter Bar." },
    { when: "One field is worked out from others.", use: "Formula." },
    { when: "Code is only read or quoted.", use: "Code View." },
    { when: "The question is asked in everyday words.", use: "Prompt Area." },
  ],
  parts: [
    {
      name: "QueryEditor",
      description:
        "A question to the data, in the language of the database. Names are completed, and how much it reads is said before it runs. What would change something has to be confirmed.",
    },
  ],
  variants: [
    {
      prop: "plan",
      value: "{ query, reads, from }",
      meaning:
        "What the database would do. Ask for it a moment after somebody stopped to write. It is shown only while its query is the one in the field.",
    },
    {
      prop: "draft",
      value: "{ query, says }",
      meaning:
        "What an agent wrote, with one plain sentence. When the query is changed, it says that the sentence may not fit any more.",
    },
    {
      prop: "problem",
      value: "{ query, says, from, to }",
      meaning: "Why it cannot run, in plain words. The place is underlined.",
    },
    {
      prop: "result",
      value: "{ query, columns, rows, total }",
      meaning: "The first rows. It turns pale as soon as the query is another one.",
    },
  ],
  accessibility: [
    "It is a plain text field, so the caret, undo and the keyboard of a phone work as always. Tab leaves the field, and completes a name only while the list is open.",
    "Control and Space opens the list of names, the arrow keys go through it, and Escape closes it.",
    "Command or Control with Enter runs a query that only reads. For one that changes something it goes to the button, which asks once more.",
    "Whether a query changes something is worked out from its words, to be careful. It does not protect the data. Give the connection only the rights that this person has.",
    "Names that exist are heavier. A mistake is said in words, and not only underlined.",
  ],
  examples: [
    {
      title: "Ask the ledger",
      kind: "good",
      code: `import * as React from "react"
import { QueryEditor, type QueryEditorLabels, type QueryPlan, type QueryResult, type QueryTable } from "@/components/ui/query-editor"

const labels: QueryEditorLabels = {
  reads: ({ reads, from }) => \`Reads \${reads} rows from \${from.join(", ")}. It changes nothing.\`,
  changes: ({ changes, from }) => \`Changes \${changes} rows in \${from.join(", ")}. This cannot be taken back.\`,
  planning: "Working out how much it reads", empty: "Write what you want to know.", run: "Run", running: "Running",
  change: "Change the data", sure: (rows) => (rows ? \`Change \${rows} rows?\` : "Sure?"), names: "Tables and columns",
  result: (shown, total) => \`\${shown} of \${total} rows\`, noRows: "Nothing fits this question.", oldResult: "This came from the query before.",
}

export function AskLedger({ tables, plan, result, run }: { tables: QueryTable[]; plan?: QueryPlan; result?: QueryResult; run: (query: string) => Promise<void> }) {
  const [query, setQuery] = React.useState("")
  return (
    <QueryEditor label="Ask the ledger" value={query} onValueChange={setQuery} tables={tables} plan={plan} result={result} onRun={run} labels={labels} />
  )
}`,
    },
    {
      title: "A rainbow for the words of the language",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { QueryEditor, type QueryEditorProps } from "@/components/ui/query-editor"

export function AskLedger(props: QueryEditorProps) {
  return <QueryEditor {...props} className="[&_textarea]:text-[#c026d3]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn", "@base-ui/react"],
  registryDependencies: ["button", "rolling-number", "table", "theme", "two-step-button", "unfold"],
  lib: ["data-tree", "mention-chip", "mention-field", "mentions", "names", "query", "shortcut", "use-once"],
  screen: {
    unavailable:
      "It runs on the data of the app. An agent gives its query as a draft, with a sentence that says what it asks.",
  },
  changelog: [
    {
      version: "0.1.2",
      notes: "On a phone with much larger text, its buttons go on in a second line instead of reaching past the edge.",
    },
    { version: "0.1.1", notes: "Compiles with the settings of a new Next.js project, which ask for ES2017." },
    { version: "0.1.0", notes: "First version." },
  ],
})

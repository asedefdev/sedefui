import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "agent-record",
  title: "Agent Record",
  kind: "component",
  group: "Agent",
  version: "0.1.0",
  tier: "pro",
  summary: "What an agent has done, and what a person had to put right. It is work, not a score.",
  keywords: [
    "agent performance",
    "accuracy",
    "error rate",
    "corrections",
    "trust",
    "quality",
    "evaluation",
    "audit",
    "track record",
    "learning",
  ],
  useWhen: [
    "Somebody has to decide how much an agent may do without asking.",
    "People ask whether an agent has become better.",
    "An audit asks how often a person had to put something right.",
  ],
  avoidWhen: [
    { when: "The agent is tried out before it works for real.", use: "Agent Trial." },
    { when: "People decide what it may do, and up to which amount.", use: "Agent Permissions." },
    { when: "They want to see how one result was found.", use: "Agent Trace." },
    { when: "It is about what the agent costs.", use: "Agent Spending." },
  ],
  parts: [
    {
      name: "AgentRecord",
      description:
        "One sentence, the weeks as a strip that can be pulled over, where the agent was wrong, and the last corrections.",
    },
  ],
  variants: [
    {
      prop: "spans",
      value: "12 weeks",
      meaning:
        "The oldest first, each with how many jobs there were and how many were put right in each field. Add them up on the server. The number of jobs behind them does not matter.",
    },
    {
      prop: "value",
      value: "two places",
      meaning: "The first and the last week that are chosen. Give all of them to begin with.",
    },
    {
      prop: "corrections",
      value: "the last 3",
      meaning: "Those of the chosen field in the chosen weeks. Ask the server when one of them changes.",
    },
    {
      prop: "onAsksChange",
      value: "set",
      meaning:
        "People can turn on that the agent asks before it writes a field. Leave it out for those who may only look.",
    },
  ],
  accessibility: [
    "The strip is a slider. The arrow keys move the time, with Shift they make it longer, and Escape brings everything back.",
    "The number of corrections stands over each week, because the bars are drawn taller than their share. The legend says how much.",
    "Whether the agent has learned is said in words, and no color says good or bad.",
  ],
  examples: [
    {
      title: "Twelve weeks of invoices",
      kind: "good",
      code: `import * as React from "react"
import { AgentRecord, type AgentRecordCorrection, type AgentRecordLabels, type AgentRecordSpan } from "@/components/ui/agent-record"

const labels: AgentRecordLabels = {
  title: ({ wrong, jobs }) => \`\${wrong} of \${jobs} invoices were put right by a person\`,
  time: (from, to, isAll) => (isAll ? "The last 12 weeks" : \`\${from.name} to \${to.name}\`),
  spans: "Weeks",
  legend: (times) => \`pale: all, filled: put right, drawn \${times} times as tall\`,
  last: "this week",
  fields: "Where it was wrong",
  asks: "Ask a person first",
  ask: (field) => \`Ask a person before it writes \${field}\`,
  trend: ({ before, after }) => \`\${before} in the first half, \${after} since\`,
  stopped: ({ stopped, wrong }) => \`\${stopped} of \${wrong} would have been stopped by that\`,
  corrections: (field) => \`\${field}, the last ones\`,
  noCorrection: "Nothing more in these weeks",
}
const fields = [{ id: "account", name: "Cost account" }, { id: "vat", name: "VAT" }]

export function LedgerRecord({ spans, find, asks, setAsk }: {
  spans: AgentRecordSpan[]
  find: (field: string, from: number, to: number) => AgentRecordCorrection[]
  asks: string[]
  setAsk: (field: string, asks: boolean) => void
}) {
  const [value, setValue] = React.useState<[number, number]>([0, spans.length - 1])
  const [field, setField] = React.useState("account")
  return (
    <AgentRecord
      spans={spans} fields={fields} value={value} onValueChange={setValue} field={field} onFieldChange={setField}
      corrections={find(field, ...value)} asks={asks} onAsksChange={setAsk} locale="en-GB" labels={labels}
    />
  )
}`,
    },
    {
      title: "Red for every mistake",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { AgentRecord, type AgentRecordProps } from "@/components/ui/agent-record"

export function LedgerRecord(props: AgentRecordProps) {
  return <AgentRecord {...props} className="text-[#dc2626]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["switch", "theme"],
  lib: ["draw", "plate", "rove", "time"],
  screen: { unavailable: "The record of an agent must not be written by an agent. The app counts it." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

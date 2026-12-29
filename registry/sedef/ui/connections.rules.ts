import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "connections",
  title: "Connections",
  kind: "component",
  group: "Build",
  version: "0.1.0",
  tier: "pro",
  summary:
    "The systems that feed this one: when data last came, how much of it got stuck and why, and who can loosen it.",
  keywords: [
    "integrations",
    "connectors",
    "sync status",
    "data sync",
    "import errors",
    "failed records",
    "retry",
    "webhook",
    "api status",
    "erp",
    "data pipeline",
  ],
  useWhen: [
    "Data comes from other systems, such as a bank or a ledger, and somebody has to notice when it stops.",
    "Records did not get through, and each reason needs another person or only another try.",
  ],
  avoidWhen: [
    { when: "New systems are found and added.", use: "Item List with a Dialog, or a page of Cards." },
    { when: "It is about one file that is read in.", use: "Column Match, and Row Check for what is wrong in it." },
    { when: "Agents did the work, and it is looked through.", use: "Agent History." },
    { when: "Only one number is watched.", use: "Stat or Trend." },
  ],
  parts: [
    {
      name: "Connections",
      description:
        "The systems that feed this one. What counts is when data last came, how much of it got stuck, and who can loosen it.",
    },
  ],
  variants: [
    { prop: "connections[].late", value: "true", meaning: "Data should have come by now. last turns amber." },
    {
      prop: "stuck[].can",
      value: '"retry"',
      meaning: 'It goes through by trying again. With "ask", somebody has to put something right first.',
    },
    {
      prop: "stuck[].state",
      value: '"trying"',
      meaning: "It is being sent again. Count many down, and take the reason out at 0.",
    },
    {
      prop: "stuck[].state",
      value: '"asked"',
      meaning: "Somebody was asked. The button says so and cannot be pressed again.",
    },
  ],
  accessibility: [
    "The systems are radio buttons, and the arrow keys go through them.",
    "The bars are only for the eye. When data last came and how much is stuck stand beside them in words.",
    "No green light stands for a system that works. The time of the last data says it better, and is true.",
    "Say why in the words of the work, such as the period November is closed, and never an error code alone.",
  ],
  examples: [
    {
      title: "Systems of a finance team",
      kind: "good",
      code: `import * as React from "react"
import { type Connection, Connections, type ConnectionsLabels } from "@/components/ui/connections"

const labels: ConnectionsLabels = {
  stuck: (count) => \`\${count} stuck\`,
  through: "all through",
  none: "nothing came",
  stuckIn: (name) => \`Stuck on the way from \${name}\`,
  throughIn: (name) => \`Everything from \${name} came through\`,
  noneIn: (name) => \`Nothing came from \${name} in the last 24 hours\`,
  bars: "Bars show the last 24 hours",
  total: (count) => \`\${count} records in the last 24 hours. Nothing waits for you here.\`,
  canFix: (name) => \`\${name} can fix it\`,
  retry: "Try again",
  ask: (name) => \`Ask \${name}\`,
  asked: "Asked",
}

export function Systems({ connections, retry, ask }: { connections: Connection[]; retry: (id: string) => void; ask: (id: string) => void }) {
  const [at, setAt] = React.useState<string>()
  return (
    <Connections
      label="Connected systems"
      connections={connections}
      value={at}
      onValueChange={setAt}
      onRetry={({ id }) => retry(id)}
      onAsk={({ id }) => ask(id)}
      locale="en-GB"
      labels={labels}
    />
  )
}`,
    },
    {
      title: "A raw button that tries everything again",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { Connections, type ConnectionsProps } from "@/components/ui/connections"

export function Systems({ retryAll, ...props }: ConnectionsProps & { retryAll: () => void }) {
  return (
    <div>
      <Connections {...props} />
      <button onClick={retryAll}>Try all again</button>
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["avatar", "button", "rolling-number", "theme"],
  lib: ["names", "plate", "rove", "time", "who"],
  screen: { unavailable: "It shows live systems. An agent names in its answer what is stuck and links there." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

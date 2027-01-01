import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "agent-trace",
  title: "Agent Trace",
  kind: "component",
  group: "Agent",
  version: "0.1.1",
  tier: "pro",
  summary:
    "How an agent came to its result: each step where it lies in time, what it read and what it cost. It can begin again from any of them.",
  keywords: [
    "trace",
    "observability",
    "debug an agent",
    "reasoning steps",
    "tool calls",
    "timeline",
    "waterfall",
    "cost per step",
    "rerun",
    "replay",
    "explainability",
  ],
  useWhen: [
    "A result looks wrong, and somebody wants to know where it went wrong.",
    "The agent should do a part of its work again, without paying for all of it twice.",
    "An audit asks how a result was found.",
  ],
  avoidWhen: [
    { when: "The work is still going on, and people may have to answer something.", use: "Agent Run." },
    { when: "The answer is a number from a table.", use: "Worked Answer." },
    { when: "Many jobs are looked at together.", use: "Agent Queue." },
    { when: "It is the history of a record, and people wrote it as well.", use: "Timeline." },
  ],
  parts: [
    {
      name: "AgentTrace",
      description:
        "The steps as bars in time, what the chosen one found and read, and a field to say what should be different.",
    },
  ],
  variants: [
    {
      prop: "passed",
      value: "seconds",
      meaning:
        "How much of the step is done in a run that began again. Leave it out for a step that is over. The bar of the run before stays behind it, pale.",
    },
    {
      prop: "onRestart",
      value: "set",
      meaning:
        "People can write what should be different and begin again from a step. Keep the results of the steps before it. Leave it out for those who may only look.",
    },
    {
      prop: "note",
      value: "a sentence",
      meaning: "Say that the result waits for a look. The agent must not say that it is right.",
    },
    {
      prop: "steps",
      value: "about 30 at most",
      meaning: "Put small calls together into a step that has a name for people.",
    },
  ],
  accessibility: [
    "The steps are radio buttons, and the arrow keys go through them.",
    "How long each step took stands in numbers beside its bar.",
    "The result is read out when it changes.",
  ],
  examples: [
    {
      title: "How an invoice was booked",
      kind: "good",
      code: `import * as React from "react"
import { AgentTrace, type AgentTraceLabels, type AgentTraceStep } from "@/components/ui/agent-trace"

const labels: AgentTraceLabels = {
  steps: "Steps",
  step: (place, cost) => (cost ? \`Step \${place}, \${cost}\` : \`Step \${place}\`),
  seconds: (seconds) => \`\${seconds.toFixed(1)} s\`,
  noRecords: "It read nothing new here",
  words: "What should it do differently?",
  restart: (place) => \`Begin again from \${place}\`,
  kept: (steps) => (steps ? \`\${steps} before it stay as they are\` : "Everything is done again"),
}

export function InvoiceTrace({ title, steps, facts, result, isWorking, restart }: {
  title: string
  steps: AgentTraceStep[]
  facts: string[]
  result: string
  isWorking: boolean
  restart: (step: string, words: string) => void
}) {
  const [step, setStep] = React.useState(steps[0]!.id)
  return (
    <AgentTrace
      title={title} facts={facts} steps={steps} value={step} onValueChange={setStep}
      onRestart={restart} pending={isWorking}
      result={result} note={isWorking ? "It is at work" : "It waits for your look"} labels={labels}
    />
  )
}`,
    },
    {
      title: "A step that is only a drawing",
      kind: "bad",
      violates: "no-raw-element",
      code: `export function Step({ name, choose }: { name: string; choose: () => void }) {
  return <button onClick={choose}>{name}</button>
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["button", "input", "theme"],
  lib: ["plate", "rove"],
  screen: { unavailable: "The trace of an agent must not be written by an agent. The app records it." },
  changelog: [
    { version: "0.1.1", notes: "On a phone with much larger text, its buttons stay on the screen." },
    { version: "0.1.0", notes: "First version." },
  ],
})

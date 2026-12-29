import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "agent-queue",
  title: "Agent Queue",
  kind: "component",
  group: "Agent",
  version: "0.1.0",
  tier: "pro",
  summary:
    "Hundreds of jobs, one mark for each. They stand where they are stuck, so that one answer lets all of them go on.",
  keywords: [
    "queue",
    "backlog",
    "bulk jobs",
    "batch",
    "operations",
    "bottleneck",
    "exceptions",
    "human in the loop",
    "job monitoring",
    "pipeline",
    "stuck",
  ],
  useWhen: [
    "Agents work on hundreds or thousands of jobs, and some of them wait for a person.",
    "Many jobs wait for the same answer.",
  ],
  avoidWhen: [
    { when: "Each job is another one and has to be read.", use: "Inbox." },
    { when: "Rows of a file have the same problem.", use: "Row Check." },
    { when: "People move single cards from one column to the next.", use: "Board." },
    { when: "Only a few agents are at work, and people want to see who does what.", use: "Agent Team." },
  ],
  parts: [
    {
      name: "AgentQueue",
      description: "The places where jobs stand, as piles, and the one question that holds those of the chosen place.",
    },
  ],
  variants: [
    {
      prop: "count",
      value: "a number",
      meaning:
        "How many jobs stand in a place. The component moves its marks from the places that got smaller to those that grew. A mark is not a certain job.",
    },
    {
      prop: "state",
      value: "stuck, work, ready",
      meaning: "Whether the jobs wait for an answer, go on by themselves, or are over and wait for a look.",
    },
    {
      prop: "title",
      value: "a question",
      meaning: "The one question behind all jobs of the place. If there are two questions, make two places.",
    },
    { prop: "wide", value: "true", meaning: "For the place that collects the others, such as Ready for your look." },
    {
      prop: "places",
      value: "4 to 8",
      meaning:
        "Put rare reasons together into one place, such as Something else. When there are more jobs than fit, one mark stands for 2, 5, 10 or more of them, and mark says so.",
    },
  ],
  accessibility: [
    "The places are radio buttons with their number and their name. The piles are only a picture of the number.",
    "The arrow keys go through the places.",
    "How many are stuck is read out when it changes.",
  ],
  examples: [
    {
      title: "Invoices that wait for an answer",
      kind: "good",
      code: `import * as React from "react"
import { AgentQueue, type AgentQueueLabels, type AgentQueuePlace } from "@/components/ui/agent-queue"

const labels: AgentQueueLabels = {
  places: "Where they are",
  mark: (jobs) => (jobs === 1 ? "One mark is one job" : \`One mark is \${jobs} jobs\`),
  empty: "nothing waits",
}

export function InvoiceQueue({ places, answer }: { places: AgentQueuePlace[]; answer: (place: string, answer: string) => void }) {
  const [place, setPlace] = React.useState(places[0]!.id)
  const stuck = places.filter((one) => one.state === "stuck").reduce((sum, one) => sum + one.count, 0)
  return (
    <AgentQueue
      title={\`\${stuck} jobs are stuck\`}
      places={places}
      value={place}
      onValueChange={setPlace}
      onAnswer={answer}
      locale="en-GB"
      labels={labels}
    />
  )
}`,
    },
    {
      title: "Every answer is the most likely one",
      kind: "bad",
      violates: "single-primary",
      code: `import { Button } from "@/components/ui/button"

export function Answers({ answer }: { answer: (id: string) => void }) {
  return (
    <div>
      <Button onClick={() => answer("yes")}>Yes, add it</Button>
      <Button onClick={() => answer("no")}>No, send back</Button>
    </div>
  )
}`,
    },
  ],
  checks: ["single-primary"],
  dependencies: ["cn"],
  registryDependencies: ["button", "rolling-number", "theme"],
  lib: ["plate", "pull", "rove", "time"],
  screen: { unavailable: "One answer lets many jobs go on. The app has to write down who gave it." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

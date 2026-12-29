import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "agent-reading",
  title: "Agent Reading",
  kind: "component",
  group: "Agent",
  version: "0.1.0",
  tier: "pro",
  summary: "What an agent reads, how fresh that is, and what it was asked but could not answer.",
  keywords: [
    "knowledge base",
    "sources",
    "sync status",
    "freshness",
    "stale content",
    "unanswered questions",
    "knowledge gaps",
    "retrieval",
    "index",
    "training data",
  ],
  useWhen: [
    "People ask why an agent says something that is no longer true.",
    "Somebody looks after what an agent knows.",
    "Questions come again and again that the agent cannot answer.",
  ],
  avoidWhen: [
    { when: "It is about single facts that the agent has kept.", use: "Agent Memory." },
    { when: "One answer should show where it was read.", use: "Sourced Answer." },
    { when: "Files are given to the agent for one job.", use: "File Upload." },
  ],
  parts: [
    {
      name: "AgentReading",
      description:
        "The sources with the time between their last change and the last reading, and beside them the questions that nobody has answered.",
    },
  ],
  variants: [
    {
      prop: "read",
      value: "days",
      meaning: "How long ago the agent read it. Leave it out for a source that it has never read.",
    },
    {
      prop: "changed",
      value: "days",
      meaning:
        "How long ago somebody changed it. When this is less than read, the agent has not seen the change, and that part of the strip is amber.",
    },
    {
      prop: "pending",
      value: "true on a source",
      meaning: "The agent reads it at this moment. Set read to 0 when it is over.",
    },
    {
      prop: "looked",
      value: "ids of sources",
      meaning: "Where the agent looked before it gave up. When the question is chosen, the other sources fade.",
    },
    {
      prop: "sources",
      value: "about 20 at most",
      meaning: "Put files and pages together into one source, such as Supplier contracts, 214 files.",
    },
  ],
  accessibility: [
    "How fresh a source is stands in words beside its strip.",
    "Each button that reads a source again has the name of the source.",
    "A question is a button that stays pressed, and the answer is written into a field with a name.",
  ],
  examples: [
    {
      title: "What the agent for invoices reads",
      kind: "good",
      code: `import * as React from "react"
import { AgentReading, type AgentReadingLabels, type AgentReadingQuestion, type AgentReadingSource } from "@/components/ui/agent-reading"

const labels: AgentReadingLabels = {
  sources: "What it reads",
  behind: (count) => (count ? \`\${count} changed since it read them\` : "It has read the newest of everything"),
  readAll: "Read all of them again",
  read: (source) => \`Read \${source} again\`,
  fresh: ({ read, changed, pending }) => (pending ? "Reads it now" : read === undefined ? "Never read" : \`Read \${read} days ago, changed \${changed} days ago\`),
  dot: "it read",
  mark: "it was changed",
  span: "90 days, until now",
  noSources: "It has nothing to read yet",
  questions: "What it could not answer",
  open: (count) => (count ? \`\${count} questions without an answer\` : "Nothing is left without an answer"),
  answered: "You answered it. It uses that from now on.",
  looked: (sources) => (sources === undefined ? "Choose a question to see where it looked" : \`It looked in \${sources} sources and found nothing\`),
  noQuestions: "It could answer everything so far",
  answer: "Your answer",
  answerHint: "Answer it once",
  teach: "Teach it",
}

export function LedgerReading({ sources, questions, readAgain, teach }: {
  sources: AgentReadingSource[]
  questions: AgentReadingQuestion[]
  readAgain: (sources: string[]) => void
  teach: (question: string, answer: string) => void
}) {
  const [question, setQuestion] = React.useState<string>()
  return (
    <AgentReading
      sources={sources} onRead={readAgain}
      questions={questions} value={question} onValueChange={setQuestion} onAnswer={teach}
      labels={labels}
    />
  )
}`,
    },
    {
      title: "A button that does not say what it reads",
      kind: "bad",
      violates: "icon-button-name",
      code: `import { Button } from "@/components/ui/button"
import { RotateCcwIcon } from "@/lib/icons"

export function ReadAgain({ read }: { read: () => void }) {
  return (
    <Button size="icon" variant="ghost" onClick={read}>
      <RotateCcwIcon />
    </Button>
  )
}`,
    },
  ],
  checks: ["icon-button-name"],
  dependencies: ["cn"],
  registryDependencies: ["button", "input", "theme"],
  lib: ["plate"],
  screen: { unavailable: "What an agent has read is known to the app, and an agent must not say it about itself." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

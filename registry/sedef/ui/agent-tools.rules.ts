import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "agent-tools",
  title: "Agent Tools",
  kind: "component",
  group: "Agent",
  version: "0.1.1",
  tier: "pro",
  summary:
    "What an agent has in its hands, told by what it does: reads, writes or spends money. Each tool is tried in its place, and the answer is the one the agent gets.",
  keywords: [
    "tool list",
    "function calling",
    "tool use",
    "playground",
    "capabilities",
    "actions",
    "unused tools",
    "dry run",
    "test a tool",
    "skills",
  ],
  useWhen: [
    "Somebody wants to know what an agent can do at all, and what it could break.",
    "An agent answers strangely, and it has to be found out whether a tool gives it the wrong answer.",
    "Tools have piled up, and those that nobody uses should go.",
  ],
  avoidWhen: [
    { when: "People decide up to which amount it may act alone.", use: "Agent Permissions." },
    { when: "The steps of one run are looked at.", use: "Agent Trace." },
    { when: "Data comes from another system, and it stopped.", use: "Connections." },
    { when: "A program gets a key.", use: "Access Keys." },
  ],
  parts: [
    {
      name: "AgentTools",
      description:
        "What an agent has in its hands, told by what it does: reads, writes or spends money. Each tool is tried in its place, and the answer is the one the agent gets.",
    },
  ],
  variants: [
    { prop: "tools[].kind", value: "reads", meaning: "It changes nothing. A try is the real thing." },
    { prop: "tools[].kind", value: "writes", meaning: "It changes records or sends something to somebody." },
    { prop: "tools[].kind", value: "spends", meaning: "It moves money, or buys something that costs money." },
    {
      prop: "tools[].title",
      value: "what it does",
      meaning:
        "Such as Answers a supplier by mail. The name by which the agent calls it is shown when the tool is open.",
    },
    {
      prop: "tools[].note",
      value: "what a try does not do",
      meaning:
        "Always give one for what writes or spends. The server must make sure that a try is only a rehearsal. The component cannot.",
    },
    {
      prop: "onTry",
      value: "a promise with the answer",
      meaning:
        "Word for word what the agent gets, not a nicer one. When it is rejected, the message of the error is shown. Leave out secrets, because the person may not be allowed to see them.",
    },
    {
      prop: "tools[].uses",
      value: "one number for each day",
      meaning: "The same days for all tools, such as the last 30. A tool with none says so and stands last.",
    },
    { prop: "onAwayChange", value: "left out", meaning: "Nobody can take a tool away here." },
  ],
  accessibility: [
    "Each tool is a button that opens it. Its name says what the tool does and how often it was used. The columns of the days are only for the eye.",
    "Enter in a field tries the tool. The answer is read out when it comes.",
    "What a try does not do describes the button.",
    "A tool that was taken away stays in its place, so it can be given back at once.",
  ],
  examples: [
    {
      title: "The tools of one agent",
      kind: "good",
      code: `import { AgentTools, type AgentTool, type AgentToolsLabels } from "@/components/ui/agent-tools"

export function HarborTools(props: {
  tools: AgentTool[]
  labels: AgentToolsLabels
  rehearse: (tool: string, values: Record<string, string>) => Promise<string>
  setAway: (tool: string, isAway: boolean) => Promise<void>
}) {
  return (
    <AgentTools
      title="What Harbor can do"
      tools={props.tools}
      onTry={props.rehearse}
      onAwayChange={props.setAway}
      labels={props.labels}
    />
  )
}`,
    },
    {
      title: "A field without a name",
      kind: "bad",
      violates: "field-label",
      code: `import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function TryPayment({ pay }: { pay: () => void }) {
  return (
    <div>
      <Input placeholder="amount" />
      <Button onClick={pay}>Run</Button>
    </div>
  )
}`,
    },
  ],
  checks: ["field-label"],
  dependencies: ["cn"],
  registryDependencies: ["button", "field", "input", "rolling-number", "theme", "unfold"],
  lib: ["plate", "use-once"],
  screen: { unavailable: "It calls the real tools of an agent, and only the app can reach them." },
  changelog: [
    { version: "0.1.1", notes: "On a phone with much larger text, its buttons stay on the screen." },
    { version: "0.1.0", notes: "First version." },
  ],
})

import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "agent-memory",
  title: "Agent Memory",
  kind: "component",
  group: "Agent",
  version: "0.4.1",
  tier: "pro",
  summary:
    "What an agent keeps in mind, as sentences that read like a text or as a list of notes. Each says where it comes from, and people add to it, correct it or make the agent forget it where it stands.",
  keywords: [
    "knowledge",
    "context",
    "personalization",
    "learned facts",
    "remember",
    "forget",
    "saved memories",
    "what the agent knows",
  ],
  useWhen: [
    "An agent keeps something from one time to the next, and acts on it.",
    "People must be able to see, correct and delete what it has learned about them.",
  ],
  avoidWhen: [
    {
      when: "People tell the agent how to work, in their own words.",
      use: "Textarea in a Field, and Agent Trial to compare it with the old one.",
    },
    { when: "It sets what the agent may do.", use: "Agent Permissions." },
    { when: "One answer rests on sources.", use: "Sourced Answer." },
    { when: "There are hundreds of entries with the same fields.", use: "Data Table." },
  ],
  parts: [
    {
      name: "AgentMemory",
      description:
        "The sentences, by subject. A click opens where one is from, how often it helped, and what can be done with it. onChange tells the app what a person changed. Write short sentences in the words of the person, one fact each. Labels, face, subjects, quote, used and scope are only needed for what the app really has.",
    },
  ],
  variants: [
    {
      prop: "titleSize",
      value: "lg",
      meaning: "On a page that is made of FormSections, so that all headings are equally large.",
    },
    {
      prop: "layout",
      value: "text",
      meaning:
        "The default. Whole sentences, by subject, that read like a paragraph. A dot stands between those without a full stop.",
    },
    {
      prop: "layout",
      value: "list",
      meaning:
        "Each on a line of its own, with where it is from. For short notes in any form, and for up to a few hundred of them. The search shows from eight on.",
    },
    {
      prop: "onAdd",
      value: "set",
      meaning:
        "People can write down something themselves. Give add and addHint, and empty for the time before there is anything.",
    },
    {
      prop: "onChange, onAdd",
      value: "a promise",
      meaning:
        "The sentence waits for it. When it ends with a text, that text stands beside the sentence, and what the person has written stays. When it ends without one, it is saved.",
    },
    {
      prop: "facts[].isNew",
      value: "true",
      meaning: "Learned a short while ago. It is pale until a person agrees, and the agent does not use it before.",
    },
    {
      prop: "facts[].options",
      value: "two values",
      meaning:
        "Two sources disagree. Both stand in the sentence in the place of the first {}, until a person chooses. Without options, {} is only text.",
    },
    {
      prop: "facts[].isStale",
      value: "true",
      meaning: "Not needed for a long time. It is pale, says when it will be forgotten, and can be kept.",
    },
    {
      prop: "facts[].isForgotten",
      value: "true",
      meaning: "It is gone, and a way back stands in its place. Leave it out of facts once that is over.",
    },
    { prop: "facts[].scope", value: "mine or all", meaning: "Whether only this agent knows it, or the whole team." },
  ],
  accessibility: [
    "Every sentence is a button that says whether it is open. After an answer the focus stays with the same sentence.",
    "Enter saves a correction, and Escape leaves it as it was.",
    "Forgetting must delete it on the server, too, also from what the agent has already loaded.",
    "To offer a way back, keep the fact for a while with isForgotten and give the labels forgotten and undo. Without them, take it out of facts once it is deleted.",
    "Always give from. Nobody can judge a fact without knowing where it comes from. Give quote when the app has kept the words, and never make one up.",
  ],
  examples: [
    {
      title: "What a price agent knows",
      kind: "good",
      code: `import { AgentMemory, type AgentMemoryLabels, type MemoryFact } from "@/components/ui/agent-memory"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

const labels: AgentMemoryLabels = {
  title: "What does the price agent know?", count: (known, asked) => \`Knows \${known} things, and asks you about \${asked}\`, find: "Search what it knows", keep: "Right, keep it", drop: "Wrong, forget it", correct: "Correct",
  forget: "Forget", stay: "Keep it", save: "Save", cancel: "Cancel", forgotten: "Forgotten.", undo: "Undo", who: "Who may know it?", mine: "Only this agent", all: "The whole team", choose: "Which one is right?",
}

export function PriceMemory({ choice, change }: { choice?: number; change: (id: string, part: Partial<MemoryFact>) => void }) {
  const facts: MemoryFact[] = [
    { id: "round", subject: "you", text: "You like prices that end in 90.", from: "You said it on 14 October", quote: "Write 4.90, not 4.87.", used: "Helped 61 times, last yesterday", scope: "mine" },
    { id: "pay", subject: "kaya", text: "Gives us {} days to pay.", options: ["30", "45"], choice, from: "Two sources disagree", quote: "The contract says 30 days. Selin said 45 on 3 December.", used: "Not used until you choose", scope: "all" },
  ]
  return (
    <AgentMemory
      face={<Avatar kind="agent" size="sm"><AvatarFallback>Pr</AvatarFallback></Avatar>} subjects={[{ id: "you", title: "You" }, { id: "kaya", title: "Kaya Packaging" }]}
      facts={facts} onChange={change} locale="en-GB" labels={labels}
    />
  )
}`,
    },
    {
      title: "Short notes about a person",
      kind: "good",
      code: `import { AgentMemory, type AgentMemoryLabels, type MemoryAnswer, type MemoryFact } from "@/components/ui/agent-memory"

const labels: AgentMemoryLabels = {
  title: "Memory", count: (known) => \`Knows \${known} things about you\`, empty: "It knows nothing about you yet. It learns while you talk, and you can tell it something here.",
  correct: "Correct", forget: "Forget", save: "Save", cancel: "Cancel", add: "Add", addHint: "Something it should know", failed: "That did not work. Try again.",
}
interface Props { facts: MemoryFact[]; save: (id: string, part: Partial<MemoryFact>) => MemoryAnswer; add: (text: string) => MemoryAnswer }

export function Notes({ facts, save, add }: Props) {
  return <AgentMemory layout="list" facts={facts} onChange={save} onAdd={add} locale="en-GB" labels={labels} />
}`,
    },
    {
      title: "Yellow, like a marker",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { AgentMemory, type AgentMemoryLabels, type MemoryFact } from "@/components/ui/agent-memory"

export function PriceMemory({ facts, labels, change }: { facts: MemoryFact[]; labels: AgentMemoryLabels; change: () => void }) {
  return <AgentMemory className="bg-[#fef9c3] text-[15px]" face={null} subjects={[{ id: "you", title: "You" }]} facts={facts} onChange={change} locale="en-GB" labels={labels} />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "button", "rolling-number", "segmented-control"],
  screen: {
    unavailable:
      "It belongs to the person, who judges what the agent has learned. An agent proposes a new fact through the app, which shows it there until the person agrees.",
  },
  changelog: [
    {
      version: "0.4.1",
      notes: "On a phone with much larger text, its buttons go on in a second line instead of reaching past the edge.",
    },
    { version: "0.4.0", notes: "titleSize makes the heading as large as that of a FormSection on the same page." },
    { version: "0.3.1", notes: "Without options, {} stays in the sentence as a person wrote it." },
    {
      version: "0.3.0",
      notes:
        "Works with little: only text and from are needed. A list for short notes, adding by hand, words for an empty memory, and saving that waits and may fail.",
    },
    { version: "0.2.0", notes: "In use, the bed of the search turns to a plate and rises." },
    { version: "0.1.0", notes: "First version." },
  ],
})

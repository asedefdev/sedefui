import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "digest",
  title: "Digest",
  kind: "component",
  group: "Agent",
  version: "0.1.2",
  tier: "pro",
  summary:
    "The report of an agent, in a conversation. First what the person has to look at, each with a box for done, and then what is only good to know.",
  keywords: [
    "report card",
    "morning report",
    "daily digest",
    "email summary",
    "scheduled report",
    "briefing",
    "agent report",
    "chat report",
    "action items",
    "monitoring report",
  ],
  useWhen: [
    "An agent reports in a conversation, every morning for example, and some of it is for the person to do.",
    "A report has more than one point, and each of them can be answered or marked as done.",
  ],
  avoidWhen: [
    { when: "An agent asks one question, or wants leave for one thing.", use: "Decision Card." },
    {
      when: "Several agents worked through the night, and it matters when, and what can be undone.",
      use: "While Away.",
    },
    { when: "Notifications come in all day, from people and agents.", use: "Inbox." },
    { when: "The answer is only text.", use: "Conversation." },
  ],
  parts: [
    {
      name: "Digest",
      description:
        "The report of an agent, in a conversation. First what the person has to look at, each with a box for done, and then what is only good to know.",
    },
  ],
  variants: [
    {
      prop: "items",
      value: "up to 5",
      meaning:
        "What the person has to look at. Put first what matters most: its first action is the filled button. Once that one is done, the next one has it.",
    },
    {
      prop: "info",
      value: "what is only good to know",
      meaning: "It has no box, so nobody takes it for work. Two of them show at first, and a button shows the rest.",
    },
    {
      prop: "missing",
      value: "one sentence",
      meaning:
        "What the report could not see, such as an account that did not answer. Always say it, or somebody takes the report for complete.",
    },
    {
      prop: "busy",
      value: "one sentence",
      meaning:
        "What the agent is doing while the report is still being made. Leave it out once the report is complete, and the result takes its place.",
    },
    {
      prop: "folded",
      value: "true",
      meaning: "Only one line stays, with the result. Fold a report when the next one comes.",
    },
    {
      prop: "onDoneChange",
      value: "a promise",
      meaning: "Keep what is done on the server. The mark shows at once, and goes back when it could not be kept.",
    },
  ],
  accessibility: [
    "The result is a heading, and is read out when it changes.",
    "Each box is named by labels.done, with the title of what it is about.",
    "Whoever chose an action goes on from the box when the action was all there was to do. After the button for the rest, they go on with what it has shown.",
    "What is missing is also read out while the report is only a line.",
  ],
  examples: [
    {
      title: "The report of every morning",
      kind: "good",
      code: `import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Digest, type DigestItem, type DigestLabels } from "@/components/ui/digest"

const labels: DigestLabels = {
  title: (open, all) =>
    open > 0
      ? \`\${open} \${open === 1 ? "thing needs" : "things need"} you\`
      : all > 0
        ? "You are through with all of it"
        : "Nothing needs you today",
  info: "Good to know",
  more: (count) => \`\${count} more\`,
  done: (title) => \`Done: \${title}\`,
  fold: "Close the report",
  unfold: "Open the report",
}

export function MorningReport(props: {
  items: DigestItem[]
  info: DigestItem[]
  missing?: string
  isOld: boolean
  act: (item: string, action: string) => Promise<void>
  keep: (item: string, done: boolean) => Promise<void>
}) {
  return (
    <Digest
      face={
        <Avatar kind="agent" tone="sea">
          <AvatarFallback>P</AvatarFallback>
        </Avatar>
      }
      name="Post"
      report="Morning report"
      time="08:00"
      items={props.items}
      info={props.info}
      missing={props.missing}
      folded={props.isOld}
      onAct={props.act}
      onDoneChange={props.keep}
      labels={labels}
    />
  )
}`,
    },
    {
      title: "Every point of the report has a filled button",
      kind: "bad",
      violates: "single-primary",
      code: `import { Button } from "@/components/ui/button"

export function Report({ act }: { act: (id: string) => void }) {
  return (
    <div>
      <Button onClick={() => act("appeal")}>Write the appeal</Button>
      <Button onClick={() => act("remind")}>Remind me tonight</Button>
    </div>
  )
}`,
    },
  ],
  checks: ["single-primary"],
  dependencies: ["cn"],
  registryDependencies: ["button", "checkbox", "theme", "unfold"],
  lib: ["use-once"],
  screen: { unavailable: "The app keeps what is done, and sends each answer to the agent. Only the app can do that." },
  changelog: [
    {
      version: "0.1.2",
      notes:
        "With very large text on a phone, the boxes and icons stand over the words, so that words and buttons are not broken.",
    },

    { version: "0.1.1", notes: "A button with long words goes on in a second line the way every button does now." },
    { version: "0.1.0", notes: "First version." },
  ],
})

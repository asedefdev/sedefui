import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "read-by",
  title: "Read By",
  kind: "component",
  group: "Display",
  version: "0.1.0",
  tier: "free",
  summary:
    "Who has read a message or a rule, and who has not yet. One line, with the names when somebody asks for them, and a reminder only for those who are missing.",
  keywords: [
    "read receipt",
    "seen by",
    "acknowledgement",
    "announcement",
    "policy",
    "delivered",
    "viewed",
    "remind",
    "unread",
  ],
  useWhen: [
    "Several people have to read something, such as a new rule or an announcement.",
    "The writer wants to remind those who have not read it, and nobody else.",
  ],
  avoidWhen: [
    { when: "It is about who is here now.", use: "Who Is Here." },
    { when: "People have to agree, and not only to read.", use: "Vote, or Sign Off for two." },
    { when: "It is only about yourself, as in a list of messages.", use: "Inbox." },
  ],
  parts: [
    {
      name: "ReadBy",
      description: "Who has read something and who has not. One line, and the names when somebody asks for them.",
    },
  ],
  variants: [
    {
      prop: "people",
      value: "up to six",
      meaning: "Each has a face in the line. It turns to ink when they have read it.",
    },
    {
      prop: "people",
      value: "more than six",
      meaning: "The last three who have read it stand in the line. The sentence counts them all.",
    },
    { prop: "onRemind", value: "left out", meaning: "Nobody can be reminded from here." },
    {
      prop: "people",
      value: 'reminded: "Reminded today"',
      meaning: "It stands beside the name, and this one is not reminded again.",
    },
  ],
  accessibility: [
    "The line is a button whose name is the sentence. The faces only repeat it and are not read out.",
    "Those who have not read it come first, because they are what somebody looks for.",
    "The button says how many people it reminds.",
  ],
  examples: [
    {
      title: "Under an announcement",
      kind: "good",
      code: `import { ReadBy, type ReadByLabels, type Reader } from "@/components/ui/read-by"

const labels: ReadByLabels = {
  standing: (read, all) => (read === all ? "Everybody has read it" : \`\${read} of \${all} have read it\`),
  waiting: "Not yet", read: "Read", remind: (count) => \`Remind \${count}\`, more: (count) => \`and \${count} more\`,
}

export function Announcement({ readers, onRemind }: { readers: Reader[]; onRemind: (ids: string[]) => Promise<void> }) {
  return (
    <article>
      <p>From 11 January the second shift starts at 14:00.</p>
      <ReadBy people={readers} onRemind={onRemind} labels={labels} />
    </article>
  )
}`,
    },
    {
      title: "Green for those who have read it",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { ReadBy, type ReadByProps } from "@/components/ui/read-by"

export function Announcement(props: ReadByProps) {
  return <ReadBy {...props} className="[&_[data-read]]:bg-[#22c55e]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["avatar", "button", "popover", "rolling-number", "theme"],
  lib: ["names", "pull", "use-once"],
  screen: { unavailable: "Only the app knows who has opened something. An agent asks it, and does not claim it." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

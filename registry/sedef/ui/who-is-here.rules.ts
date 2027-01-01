import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "who-is-here",
  title: "Who Is Here",
  kind: "component",
  group: "Display",
  version: "0.1.1",
  tier: "free",
  summary:
    "Who else has this record open, and what they are changing right now. Whoever moves to another field goes there before your eyes.",
  keywords: [
    "presence",
    "live users",
    "online",
    "collaboration",
    "who is viewing",
    "realtime",
    "typing indicator",
    "avatars",
    "multiplayer",
  ],
  useWhen: [
    "Several people and agents have the same record open, and could change the same field.",
    "People should see that an agent is at work on a field before they type into it.",
  ],
  avoidWhen: [
    { when: "It says who has access, open or not.", use: "Share." },
    { when: "It says what somebody has changed.", use: "Timeline, or Versions." },
    { when: "Several people write in one text.", use: "Editor. It shows them in the text." },
    { when: "An agent has a task of its own.", use: "Agent Run." },
  ],
  parts: [
    {
      name: "WhoIsHere",
      description:
        "Holds a screen that several people are on. Whoever moves goes to their new place, and does not vanish and appear.",
    },
    { name: "LookingOn", description: "Those who only look on. Put it at the top of the screen." },
    {
      name: "HereAt",
      description:
        "Who is at one place, such as a field, and who of them is changing it. Give it a place that is as wide with nobody in it.",
    },
    {
      name: "useWriterAt",
      description:
        "Who is changing a place right now. Let its value step back while somebody does, and do not let anyone else write there.",
    },
  ],
  variants: [
    {
      prop: "people",
      value: '[{ id: "lena", name: "Lena Vogt", letters: "LV", at: "terms", isWriting: true }]',
      meaning: "Everyone except the person who reads it, as your server tells it. Without at they only look on.",
    },
    {
      prop: "most",
      value: "3",
      meaning: "How many faces there is room for. The others are counted, and their names are said.",
    },
  ],
  accessibility: [
    "Every face has the name of its person. An agent is a tile, and light passes over it while it changes something.",
    "It is not read out by itself, because people come and go all the time. When somebody else is changing a field, say so with the field, too.",
  ],
  examples: [
    {
      title: "A field that somebody else is changing",
      kind: "good",
      code: `import { Input } from "@/components/ui/input"
import { HereAt, LookingOn, type PersonHere, useWriterAt, WhoIsHere } from "@/components/ui/who-is-here"

const labels = { writing: (name: string) => \`\${name} is writing\`, more: (many: number) => \`+\${many}\` }

function Terms({ value }: { value: string }) {
  const writer = useWriterAt("terms")
  return (
    <div className="grid grid-cols-2 items-center gap-3">
      <Input aria-label="Terms" defaultValue={value} readOnly={Boolean(writer)} />
      <HereAt place="terms" />
    </div>
  )
}

export function Supplier({ people, terms }: { people: PersonHere[]; terms: string }) {
  return (
    <WhoIsHere people={people} labels={labels}>
      <LookingOn />
      <Terms value={terms} />
    </WhoIsHere>
  )
}`,
    },
    {
      title: "A field without a name",
      kind: "bad",
      violates: "field-label",
      code: `import { Input } from "@/components/ui/input"
import { HereAt, type PersonHere, WhoIsHere } from "@/components/ui/who-is-here"

const labels = { writing: (name: string) => \`\${name} is writing\`, more: (many: number) => \`+\${many}\` }

export function Supplier({ people }: { people: PersonHere[] }) {
  return (
    <WhoIsHere people={people} labels={labels}>
      <Input placeholder="Terms" />
      <HereAt place="terms" />
    </WhoIsHere>
  )
}`,
    },
  ],
  checks: ["field-label"],
  dependencies: ["cn"],
  registryDependencies: ["avatar", "theme"],
  lib: ["pull"],
  screen: { unavailable: "Only the server knows who has it open. An agent must not say so." },
  changelog: [
    {
      version: "0.1.1",
      notes: "Where only a few letters of the words would fit beside the faces, only the faces are shown.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

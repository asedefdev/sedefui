import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "share",
  title: "Share",
  kind: "component",
  group: "Agent",
  version: "0.1.2",
  tier: "pro",
  summary:
    "Who may do what with one thing, people and agents alike. Each level is a bed, and a name is pulled from one to another. An agent gets its right for a while.",
  keywords: [
    "sharing",
    "share dialog",
    "access",
    "permissions",
    "invite",
    "collaborators",
    "roles",
    "members",
    "access control",
  ],
  useWhen: [
    "Somebody decides who may see, comment on or change a page, a record or a file.",
    "An agent needs access to one thing, and only for as long as its work takes.",
  ],
  avoidWhen: [
    { when: "It is about what an agent may do everywhere.", use: "Agent Permissions." },
    { when: "A piece of work goes to somebody else.", use: "Handoff." },
    { when: "It is about what everybody with a role may do.", use: "Role Reach." },
    { when: "Somebody comes into the team.", use: "Invite." },
    { when: "An administrator gives rights to hundreds of people.", use: "Data Table with a Select in each row." },
    { when: "There is only one level, and people are just added.", use: "Combobox with several values." },
  ],
  parts: [
    {
      name: "Share",
      description:
        "A field that adds somebody, a bed for each level, and a panel for the one that is clicked. It keeps nothing itself: the callbacks tell the app what to change. children stands below, for example a link that can be copied.",
    },
  ],
  variants: [
    {
      prop: "entries[].fixed",
      value: "true",
      meaning: "Cannot be moved or removed, such as the owner. There is always one who may do everything.",
    },
    {
      prop: "entries[].left",
      value: "120",
      meaning: "Minutes until it ends. The name carries them, in amber for the last 15.",
    },
    {
      prop: "people[].kind",
      value: "agent",
      meaning: "Its panel also asks for how long. Give it an end whenever it may change something.",
    },
  ],
  accessibility: [
    "Everything a pull does is also in the panel that a click or Enter opens: another level, how long, and leaving.",
    "Say in labels.help that names can be pulled, since nothing else shows it.",
    'The levels are few and say what one may do, such as "Can comment". Do not name them after roles.',
    "The server checks every level, and ends the access of an agent by its own clock. What is shown here protects nothing.",
    "An agent never gives a right to itself or to another one. It asks a person.",
  ],
  examples: [
    {
      title: "Three levels, and an agent for two hours",
      kind: "good",
      code: `import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Share, type ShareEntry, type ShareLabels, type SharePerson } from "@/components/ui/share"

interface Props { entries: ShareEntry[]; move: (id: string, level: string) => void; add: (id: string) => void; remove: (id: string) => void; limit: (id: string, left: number | undefined) => void }
const people: SharePerson[] = [
  { id: "elif", name: "Elif", note: "Purchasing", kind: "person", face: <Avatar size="sm"><AvatarFallback>EK</AvatarFallback></Avatar> },
  { id: "stock", name: "Stock agent", note: "Matches products", kind: "agent", face: <Avatar kind="agent" size="sm"><AvatarFallback>S</AvatarFallback></Avatar> },
]
const labels: ShareLabels = {
  title: "Share", add: "Add a person or an agent", open: "Open the list", nobody: "Nobody has this name", help: "Pull a name to another place, or click it. An agent may change things for 2 hours.",
  remove: "Take off the list", how: "What it may do", howLong: "For how long", noLimit: "No end", left: (time) => \`Ends in \${time}\`,
}

export function Access({ entries, move, add, remove, limit }: Props) {
  return (
    <Share
      people={people} entries={entries} limits={[60, 120, 480]} locale="en-GB" labels={labels} onMove={move} onAdd={add} onRemove={remove} onLimit={limit}
      levels={[{ id: "change", title: "Can change", short: "Change" }, { id: "comment", title: "Can comment", short: "Comment" }, { id: "see", title: "Can only see", short: "See" }]}
    />
  )
}`,
    },
    {
      title: "A color for each level",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Share, type ShareEntry, type ShareLabels, type SharePerson } from "@/components/ui/share"

export function Access({ people, entries, labels, act }: { people: SharePerson[]; entries: ShareEntry[]; labels: ShareLabels; act: () => void }) {
  return <Share className="bg-[#ecfdf5] p-[18px]" people={people} entries={entries} levels={[{ id: "see", title: "Can see", short: "See" }]} limits={[60]} locale="en-GB" labels={labels} onMove={act} onAdd={act} onRemove={act} onLimit={act} />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme", "button", "combobox", "rolling-number", "segmented-control"],
  lib: ["pull", "time"],
  screen: {
    unavailable:
      "Who may do what is up to a person. An agent that needs access asks for it, and the question comes up in the Inbox.",
  },
  changelog: [
    { version: "0.1.2", notes: "On a phone with much larger text, its buttons stay on the screen." },
    { version: "0.1.1", notes: "What is left of the time never says 60 minutes." },
    { version: "0.1.0", notes: "First version." },
  ],
})

import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "board",
  title: "Board",
  kind: "component",
  group: "Display",
  version: "0.2.1",
  tier: "pro",
  summary:
    "Work as cards in columns, done by people and agents side by side. A card is dragged to its next column, or put on whoever should take it.",
  keywords: ["kanban", "task board", "cards", "columns", "drag and drop", "backlog", "sprint", "assign"],
  useWhen: [
    "Work goes through three to five stages, and people move it on.",
    "People and agents share the work, and it must be clear who has what.",
  ],
  avoidWhen: [
    { when: "People compare many values of each item.", use: "Data Table." },
    { when: "One agent goes through steps.", use: "Agent Run." },
    { when: "It matters who does it and who waits for whom.", use: "Agent Team." },
    { when: "It matters when the work is done.", use: "Schedule." },
    { when: "Only the order matters, not a stage.", use: "A list with a single column." },
  ],
  parts: [
    {
      name: "Board",
      description:
        "Takes the columns and the cards from the app and draws them. It keeps no order itself: onMove tells the app where a card goes, and the app changes the order at once. With targets and onGive, those who can take a card come up at the foot while one is held. value and onValueChange open a card beside the board.",
    },
  ],
  variants: [
    { prop: "items[].state", value: "idle", meaning: "Nobody is at it. The note says who has it." },
    { prop: "items[].state", value: "working", meaning: "An agent is at it. Light passes as far as progress says." },
    {
      prop: "items[].state",
      value: "waiting",
      meaning: "The agent has asked something. The note says so in two or three words.",
    },
    {
      prop: "items[].state",
      value: "ready",
      meaning: 'The agent is through, and a person looks at it next. The note says "Your turn", never "Done".',
    },
    {
      prop: "items[].fixed",
      value: "true",
      meaning: "It cannot be moved, for example because the person may not. Say why where the card opens.",
    },
  ],
  accessibility: [
    "With the keyboard, the arrow keys go from card to card. Space takes a card, the arrow keys move it, Space puts it down, and Escape puts it back. Say so in labels.help.",
    "Every place is read out while a card is moved. Give labels in the user's language.",
    "The targets are for the pointer. Offer the same where the card opens, with a Handoff.",
    "An agent does not move a card to the last column. That something is done is for a person to say.",
    "Check on the server that a person may move or give a card.",
  ],
  examples: [
    {
      title: "Tasks of a small team with two agents",
      kind: "good",
      code: `import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Board, type BoardItem, type BoardLabels } from "@/components/ui/board"

interface Mate { id: string; name: string; short: string; isAgent: boolean; busy: boolean }
interface Props {
  mates: Mate[]
  items: BoardItem[]
  open?: string
  show: (id: string) => void
  move: (id: string, column: string, before?: string) => void
  give: (id: string, mate: string) => void
}
const columns = [
  { id: "next", title: "Next", empty: "Nothing planned" },
  { id: "now", title: "In progress", empty: "Nobody is at work" },
  { id: "check", title: "To check", empty: "Nothing to check" },
  { id: "done", title: "Done" },
]
const labels: BoardLabels = {
  help: "Press Space to move it, and the arrow keys to go to another card.",
  held: (title) => \`\${title} is held. Move it with the arrow keys, put it down with Space, or press Escape.\`,
  moved: (title, column, position) => \`\${title}: \${column}, position \${position}.\`,
  cancelled: (title) => \`\${title} is back in its place.\`,
  progress: (done, total) => \`\${done} of \${total}\`,
}

export function Tasks({ mates, items, open, show, move, give }: Props) {
  const targets = () => mates.map(({ id, name, short, isAgent, busy }) => ({ id, name, group: isAgent ? "agents" : "people", face: <Avatar kind={isAgent ? "agent" : "person"} busy={busy}><AvatarFallback>{short}</AvatarFallback></Avatar> }))
  return <Board label="Tasks" columns={columns} items={items} value={open} onValueChange={show} onMove={move} targets={targets} onGive={give} labels={labels} />
}`,
    },
    {
      title: "Columns with colors of their own",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Board, type BoardItem, type BoardLabels } from "@/components/ui/board"

export function Tasks({ items, labels, move }: { items: BoardItem[]; labels: BoardLabels; move: (id: string, column: string) => void }) {
  return <Board label="Tasks" className="bg-[#eef2ff]" columns={[{ id: "next", title: "Next" }]} items={items} onMove={move} labels={labels} />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "rolling-number"],
  screen: {
    parts: [
      {
        name: "Board",
        children: "none",
        events: ["open", "move", "give"],
        props: {
          source: {
            type: "source",
            required: true,
            description:
              "The columns and the cards, as the app records them. An agent cannot say itself that its work is done.",
          },
          label: { type: "text", required: true, maxLength: 60, description: "Names the board." },
        },
      },
    ],
  },
  changelog: [
    {
      version: "0.2.1",
      notes: "What stands in it for screen readers only no longer makes the area around it scroll as well.",
    },
    { version: "0.2.0", notes: "Numbers roll to their new value, digit by digit." },
    { version: "0.1.0", notes: "First version." },
  ],
})

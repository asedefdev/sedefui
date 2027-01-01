import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "while-away",
  title: "While Away",
  kind: "component",
  group: "Agent",
  version: "0.1.1",
  tier: "pro",
  summary:
    "What agents did while nobody looked. The night is a bed with the work where it happened, and first comes what waits for the person.",
  keywords: [
    "overnight report",
    "morning report",
    "daily digest",
    "catch up",
    "what happened",
    "activity summary",
    "since your last visit",
    "autonomous agents",
    "unread",
    "undo",
    "night shift",
  ],
  useWhen: [
    "Agents go on working while people sleep, and somebody has to know in the morning what came of it.",
    "Somebody comes back after some hours or some days, and only what is new counts.",
  ],
  avoidWhen: [
    { when: "Things come in all day, from people and agents.", use: "Inbox." },
    { when: "Hundreds of jobs wait for the same few answers.", use: "Agent Queue." },
    { when: "Somebody wants to know how one result came about.", use: "Agent Trace." },
    { when: "It must be proved later who did what.", use: "Audit Trail." },
  ],
  parts: [
    {
      name: "WhileAway",
      description:
        "What agents did while nobody looked. The night is a bed with the work where it happened, and first comes what waits for the person.",
    },
  ],
  variants: [
    {
      prop: "items",
      value: "10 to 50",
      meaning:
        "Tell what is alike as one, such as Ledger booked 186 invoices, and not as 186 rows. With thousands, the bed lets neighbors grow together, and a list shows four and offers more.",
    },
    {
      prop: "state",
      value: "waits, undo, done",
      meaning:
        "waits stops until the person answers, and stays in sight even when it was seen. undo is over and can be taken back until a time you name. done is over.",
    },
    {
      prop: "from",
      value: "some hours before value",
      meaning: "The bed begins before the person went away, so that they recognize what they still saw themselves.",
    },
    {
      prop: "value",
      value: "a moment",
      meaning:
        "Until when everything was seen. Keep it for each person on the server. The button moves it to now, and the edge of the plate moves it anywhere.",
    },
    {
      prop: "actions",
      value: "one or two Buttons",
      meaning: "What the person can answer. Only the first thing that waits has a filled button.",
    },
  ],
  accessibility: [
    "The number of things that wait is the heading, and is read out when it changes.",
    "The bed is only a picture. Everything on it is also in the three lists, with its time.",
    "The edge of the plate is a slider. The arrow keys move it by an hour, Home and End go to both ends, and Escape gives up a pull.",
    "Each Undo is described by what it takes back.",
  ],
  examples: [
    {
      title: "The night of the accounts",
      kind: "good",
      code: `import { WhileAway, type WhileAwayItem, type WhileAwayLabels } from "@/components/ui/while-away"

const labels: WhileAwayLabels = {
  title: (waits) => (waits === 1 ? "1 thing waits for you" : \`\${waits} things wait for you\`),
  about: ({ done, undo }, since) => \`\${done} jobs are done since \${since}, and \${undo} of them can be undone.\`,
  groups: { waits: "Waits for you", undo: "Done, and can still be undone", done: "Done" },
  seenUntil: "Seen until",
  seen: "Seen",
  undo: "Undo",
  until: (time) => \`until \${time}\`,
  more: (count) => \`\${count} more\`,
}

export function Night(props: {
  items: WhileAwayItem[]
  now: string
  seen: string
  save: (moment: string) => Promise<void>
  takeBack: (id: string) => Promise<void>
}) {
  return (
    <WhileAway
      items={props.items}
      from="2026-12-28T16:00"
      to={props.now}
      value={props.seen}
      onValueChange={props.save}
      onUndo={props.takeBack}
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
      <Button onClick={() => answer("ask")}>Ask the supplier</Button>
      <Button onClick={() => answer("right")}>It is right</Button>
    </div>
  )
}`,
    },
  ],
  checks: ["single-primary"],
  dependencies: ["cn"],
  registryDependencies: ["button", "rolling-number", "theme", "unfold"],
  lib: ["away", "draw", "lanes", "mark", "plate", "pull", "rove", "time", "use-once", "use-size"],
  screen: { unavailable: "It says what was done and what can be undone. Only the app knows that." },
  changelog: [
    { version: "0.1.1", notes: "On a phone with much larger text, its buttons stay on the screen." },
    { version: "0.1.0", notes: "First version." },
  ],
})

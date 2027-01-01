import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "inbox",
  title: "Inbox",
  kind: "component",
  group: "Agent",
  version: "0.1.1",
  tier: "pro",
  summary:
    "What happened, in the order of what it asks of you. What waits for an answer comes first and is answered on the spot, and everything else is read or put off with a pull.",
  keywords: [
    "notification center",
    "alerts",
    "activity feed",
    "snooze",
    "mark as read",
    "unread",
    "approvals",
    "requests",
    "notification bell",
    "notification list",
  ],
  useWhen: [
    "Agents and people need answers from somebody who is not always there.",
    "Things happen while a person is away, and some of them wait for that person.",
  ],
  avoidWhen: [
    { when: "Something has just finished, and the user is still there.", use: "Toast." },
    { when: "An agent needs a careful look before it may act.", use: "Decision Card, opened from the Inbox." },
    { when: "People look back at what happened to one thing.", use: "Timeline." },
    { when: "Everybody may see it, and nobody in particular has to act.", use: "Conversation." },
  ],
  parts: [
    {
      name: "Inbox",
      description:
        "Sorts the items by what they ask: those with actions and no answer wait, others only inform, and those with later come back. It keeps none itself: the callbacks tell the app what to change.",
    },
  ],
  variants: [
    {
      prop: "items[].actions",
      value: "buttons",
      meaning: "It waits for an answer. At most two, short ones. It cannot be marked as read before.",
    },
    {
      prop: "items[].answer",
      value: "You gave 2 more hours",
      meaning: "What was answered. It takes the place of detail, and onUndo takes it back.",
    },
    { prop: "items[].later", value: "Tomorrow 09:00", meaning: "It is put off until then. The app brings it back." },
    {
      prop: "items[].steps",
      value: "[{ text, time }]",
      meaning: "What an agent did one after the other, told once instead of five times.",
    },
  ],
  accessibility: [
    "Whatever a pull does, a button does, too. The buttons show on hover, on focus and on touch screens, where a menu also marks something as read.",
    "Say in title who wants what, in one sentence that also makes sense when it is read out alone.",
    "Send to it only what one person has to know or answer. Whatever nobody reacts to belongs in a Timeline.",
    "Let nothing important happen because a notification was not seen. An agent whose question stays open waits.",
    "Pass a face for everybody: agents look different from people.",
  ],
  examples: [
    {
      title: "An agent asks for more time",
      kind: "good",
      code: `import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Inbox, type InboxItem, type InboxLabels } from "@/components/ui/inbox"

interface Props {
  events: InboxItem[]
  answer?: string
  give: (minutes: number) => void
  open: (id: string) => void
  read: (ids: string[]) => void
  later: (id: string, moment: string | undefined) => void
  undo: (id: string) => void
}
const labels: InboxLabels = {
  title: "Notifications", waiting: "Waiting for you", waits: (count) => (count ? \`\${count} wait for you\` : "nothing waits for you"), info: "Good to know", later: "Later",
  nothing: "Nobody needs anything from you.", allRead: "Mark all as read", read: "Read", needsAnswer: "This needs an answer", snooze: "Remind me later", bringBack: "Show it now", undo: "Undo",
  steps: (count) => \`\${count} steps\`,
}

export function Notifications({ events, answer, give, open, read, later, undo }: Props) {
  const question: InboxItem = {
    id: "stock", face: <Avatar kind="agent" size="sm"><AvatarFallback>S</AvatarFallback></Avatar>, title: "The stock agent runs out of time", detail: "It matched 640 of 900 products and has 12 minutes left", time: "1 min", answer,
    actions: <><Button size="sm" onClick={() => give(120)}>Give 2 hours</Button><Button size="sm" variant="ghost" onClick={() => give(0)}>Let it end</Button></>,
  }
  return <Inbox items={[question, ...events]} moments={[{ value: "hour", label: "In 1 hour" }, { value: "tomorrow", label: "Tomorrow 09:00" }]} labels={labels} onOpen={open} onRead={read} onLater={later} onUndo={undo} />
}`,
    },
    {
      title: "Red so that nobody misses it",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Inbox, type InboxItem, type InboxLabels } from "@/components/ui/inbox"

export function Notifications({ events, labels, act }: { events: InboxItem[]; labels: InboxLabels; act: () => void }) {
  return <Inbox className="w-[371px] bg-[#fee2e2]" items={events} moments={[]} labels={labels} onOpen={act} onRead={act} onLater={act} onUndo={act} />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme", "button", "dropdown-menu", "rolling-number"],
  lib: ["pull"],
  screen: {
    unavailable:
      "It belongs to one person and gathers everything that waits for them. An agent sends its question to the app, which shows it there.",
  },
  changelog: [
    {
      version: "0.1.1",
      notes:
        "Where there is hardly any room, such as on a phone with much larger text, the tools of a row stand under its words.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

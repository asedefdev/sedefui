import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "schedule",
  title: "Schedule",
  kind: "component",
  group: "Display",
  version: "0.1.0",
  tier: "pro",
  summary:
    "A calendar of what people and agents do, by day, week and month. Everything in it is pulled to another time, and what an agent proposes waits for a person.",
  keywords: [
    "calendar",
    "agenda",
    "planner",
    "week view",
    "month view",
    "day view",
    "events",
    "appointments",
    "bookings",
    "timetable",
  ],
  useWhen: [
    "People plan their time, or the time of a team.",
    "An agent places work in a week, and a person looks at it before it counts.",
  ],
  avoidWhen: [
    { when: "The user picks a single day in a form.", use: "Date Picker." },
    { when: "It shows what has happened, and who did it.", use: "Timeline." },
    { when: "Work goes through stages, and the time does not matter.", use: "Board." },
    { when: "Only a time is needed.", use: "Time Field." },
  ],
  parts: [
    {
      name: "Schedule",
      description:
        "Takes the events from the app and draws them. It keeps none itself: onMove and onAdd tell the app what to change. It fills the height it is given, so give it one. details fills a panel beside the event that is open.",
    },
  ],
  variants: [
    {
      prop: "view",
      value: "day",
      meaning: "One day, with the week above it. On a narrow screen this also stands for a week.",
    },
    { prop: "view", value: "week", meaning: "Seven days beside each other." },
    {
      prop: "view",
      value: "month",
      meaning: "All weeks of a month. What a day has no room for is counted, and a click opens the day.",
    },
    {
      prop: "events[].start",
      value: "2027-01-12T22:00",
      meaning:
        "A moment, and end is one, too. Over midnight it goes on in the next day. From 24 hours on it lies over the days.",
    },
    {
      prop: "events[].start",
      value: "2027-01-14",
      meaning: "A day, and end is one, too. It takes whole days, and the last one belongs to it.",
    },
    {
      prop: "events[].state",
      value: "proposed",
      meaning: "An agent proposes it. It is pale and takes no place until a person agrees.",
    },
    {
      prop: "events[].fixed",
      value: "true",
      meaning: "It cannot be moved, for example because others take part. Say why in its details.",
    },
  ],
  accessibility: [
    "With the keyboard, the arrow keys go from event to event. Space takes one, the arrow keys move it, with Shift they change how long it takes, Space puts it down, and Escape puts it back. Say so in labels.help.",
    "Moving and adding also work without pulling: the button adds an event at the next free hour, and a Time Field belongs in the details.",
    'An agent only proposes. It is a person who sets state to "set".',
    'Days and moments are text without a time zone, such as "2027-01-12T09:00". Turn instants into the time zone of the reader before you pass them, and pass now in the same one.',
    "Check on the server that a person may move an event, and that the time is still free.",
  ],
  examples: [
    {
      title: "A week with an agent in it",
      kind: "good",
      code: `import * as React from "react"
import { Button } from "@/components/ui/button"
import { Schedule, type ScheduleEvent, type ScheduleLabels, type ScheduleSpan, type ScheduleView } from "@/components/ui/schedule"

interface Props {
  today: string
  events: ScheduleEvent[]
  move: (id: string, to: ScheduleSpan) => void
  add: (event: ScheduleSpan & { title: string }) => void
  accept: (id: string) => void
}
const labels: ScheduleLabels = {
  views: { day: "Day", week: "Week", month: "Month" }, view: "View", today: "Today", previous: "Previous", next: "Next", allDay: "All day", add: "New event", name: "What is it?",
  proposed: "Waits for you", more: (count) => \`+\${count}\`,
  help: "Press Space to move it. The arrows move it, and with Shift they change how long it takes.",
  held: (title) => \`\${title} is held. Move it with the arrows, and press Space to put it down.\`,
  moved: (title, when) => \`\${title}: \${when}\`,
  cancelled: (title) => \`\${title} stayed where it was.\`,
}

export function Week({ today, events, move, add, accept }: Props) {
  const [view, setView] = React.useState<ScheduleView>("week")
  const [day, setDay] = React.useState(today)
  const [open, setOpen] = React.useState<string>()
  return (
    <Schedule
      className="h-160" aria-label="Your week" locale="en-GB" labels={labels} events={events} view={view} onViewChange={setView} day={day} onDayChange={setDay}
      value={open} onValueChange={setOpen} onMove={move} onAdd={add}
      details={(event) => (
        <>
          <p className="font-semibold">{event.title}</p>
          {event.note && <p className="text-muted-foreground">{event.note}</p>}
          {event.state === "proposed" && <Button size="sm" onClick={() => accept(event.id)}>Accept</Button>}
        </>
      )}
    />
  )
}`,
    },
    {
      title: "A height and a color out of nowhere",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Schedule, type ScheduleEvent, type ScheduleLabels } from "@/components/ui/schedule"

export function Week({ today, events, labels, show }: { today: string; events: ScheduleEvent[]; labels: ScheduleLabels; show: (day: string) => void }) {
  return <Schedule className="h-[613px] bg-[#f8fafc]" aria-label="Your week" locale="en-GB" labels={labels} events={events} view="week" onViewChange={() => {}} day={today} onDayChange={show} />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme", "button", "rolling-number", "segmented-control"],
  lib: ["lanes", "time", "use-now"],
  screen: {
    parts: [
      {
        name: "Schedule",
        children: "none",
        events: ["open", "move", "add"],
        props: {
          source: {
            type: "source",
            required: true,
            description: "The events, as the app records them. What an agent adds is proposed until a person agrees.",
          },
          label: { type: "text", required: true, maxLength: 60, description: "Names the schedule." },
          view: { type: "choice", options: ["day", "week", "month"], description: "What it shows first." },
          day: { type: "date", description: "The day it is around at first." },
        },
      },
    ],
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

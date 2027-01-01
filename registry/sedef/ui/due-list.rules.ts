import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "due-list",
  title: "Due List",
  kind: "component",
  group: "Process",
  version: "0.1.3",
  tier: "pro",
  summary: "What is late, what is for today and what is still coming, in one stream. A job is pulled to its new day.",
  keywords: [
    "to do list",
    "todo",
    "tasks",
    "deadlines",
    "overdue",
    "my day",
    "agenda",
    "workload",
    "capacity",
    "due date",
  ],
  useWhen: [
    "Somebody opens the app in the morning and asks what has to be done today.",
    "Jobs can wait until another day, and a day has only so many hours.",
  ],
  avoidWhen: [
    { when: "Things happen at an hour of a day.", use: "Schedule." },
    { when: "Jobs depend on each other.", use: "Work Span." },
    { when: "There are hundreds of them to search in.", use: "Data Table." },
    { when: "A team moves work from one state to the next.", use: "Board." },
  ],
  parts: [
    {
      name: "DueList",
      description:
        "What is late, what is for today and what is still coming, in one stream. A job is pulled to its new day. A day with too much is said to be too full, and is not forbidden. onMove and onDone tell the app. Put a job that was moved at the end of jobs, so that it comes last on its new day.",
    },
  ],
  variants: [
    { prop: "days", value: "hours", meaning: "How many hours there are, with a bar of how full the day is." },
    { prop: "days", value: "closed", meaning: "Nothing can be put there, such as on what is late." },
  ],
  accessibility: [
    "Alt with an arrow key moves a job to the next day that takes one, and the focus goes along. Say so in labels.how.",
    "The arrow at the end of a row opens a menu with the same days. For a finger it is a grip: pulled, it takes the job along, and tapped, it opens the menu. A pull anywhere else scrolls the page.",
    "How late a job is, is said in words. The color comes on top.",
    "A job that is done stays until the app takes it away, so that a wrong press can be taken back.",
  ],
  examples: [
    {
      title: "What is due for one person",
      kind: "good",
      code: `import { type DueDay, type DueJob, DueList, type DueListLabels } from "@/components/ui/due-list"

const labels: DueListLabels = {
  how: "Alt with an arrow key moves it to another day.",
  room: (used, hours, isFull) => \`\${used} of \${hours} hours\${isFull ? ", too full" : ""}\`,
  open: (jobs) => \`\${jobs} waiting\`,
  hours: (hours) => \`\${hours} h\`,
  done: (job) => \`\${job} is done\`,
  move: (job) => \`Move \${job}\`,
  empty: (day) => (day.closed ? "Nothing is late" : "Nothing yet"),
}

export function MyDay({
  days,
  jobs,
  move,
  finish,
}: {
  days: DueDay[]
  jobs: DueJob[]
  move: (job: string, day: string) => void
  finish: (job: string, done: boolean) => void
}) {
  return <DueList label="What is due" days={days} jobs={jobs} onMove={move} onDone={finish} labels={labels} />
}`,
    },
    {
      title: "Boxes that nobody can tell apart",
      kind: "bad",
      violates: "field-label",
      code: `import { Checkbox } from "@/components/ui/checkbox"

export function MyDay({ jobs }: { jobs: string[] }) {
  return (
    <ul>
      {jobs.map((job) => (
        <li key={job}><Checkbox /> {job}</li>
      ))}
    </ul>
  )
}`,
    },
  ],
  checks: ["field-label"],
  dependencies: ["cn"],
  registryDependencies: ["checkbox", "dropdown-menu", "rolling-number", "theme"],
  lib: ["pull"],
  screen: { unavailable: "What is moved or done has to be written down by the app." },
  changelog: [
    {
      version: "0.1.3",
      notes: "With very large text on a phone, a job is written out in full, and how late it is stands below.",
    },

    {
      version: "0.1.2",
      notes: "A row stays on the screen when text is much larger. What is late gets shorter together with the name.",
    },
    {
      version: "0.1.1",
      notes: "A day that is exactly full no longer counts as too full when the hours are parts of an hour.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

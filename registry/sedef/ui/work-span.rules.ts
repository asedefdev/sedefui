import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "work-span",
  title: "Work Span",
  kind: "component",
  group: "Process",
  version: "0.1.0",
  tier: "pro",
  summary: "Jobs lie on a bed of days. While one is pulled, those that wait for it already show their new days.",
  keywords: [
    "gantt",
    "project plan",
    "dependencies",
    "critical path",
    "milestones",
    "deadline",
    "work plan",
    "roadmap",
    "scheduling jobs",
  ],
  useWhen: [
    "Several jobs of some days each depend on one another and end on a promised day.",
    "Somebody has to see what moves when one of them takes longer.",
  ],
  avoidWhen: [
    { when: "Things happen at an hour of a day.", use: "Schedule." },
    { when: "The jobs have a day on which they are due, and nothing else.", use: "Due List." },
    { when: "Work goes from one state to the next.", use: "Board." },
    { when: "It lists what has happened already.", use: "Timeline." },
  ],
  parts: [
    {
      name: "WorkSpan",
      description:
        "Jobs lie on a bed of days. While one is pulled, those that wait for it already show their new days. Days off have no place on the bed. onValueChange gets all jobs, with those that had to move along. Give the plan as it was in original, and a button brings it back.",
    },
  ],
  variants: [
    {
      prop: "promised",
      value: "2027-01-11",
      meaning: "A line stands after this day, and a sentence says how late it gets.",
    },
    { prop: "daysOff", value: "[5, 6]", meaning: "Friday and Saturday are off. Without it, Saturday and Sunday are." },
  ],
  accessibility: [
    "The arrow keys move a job, with Shift they change how long it takes. Enter keeps it, and Escape does not. Say so in labels.how.",
    "Which jobs move along is said in a sentence, with their names.",
    "Up to about thirty jobs and half a year. Above that, show one part of the plan.",
    "Jobs that wait for each other are drawn as they are. Check that on the server.",
    "In a narrow place the names stand over their jobs.",
  ],
  examples: [
    {
      title: "Closing a month",
      kind: "good",
      code: `import * as React from "react"
import { type SpanJob, WorkSpan, type WorkSpanLabels } from "@/components/ui/work-span"

const labels: WorkSpanLabels = {
  how: "Arrow keys move it, with Shift they change how long it takes. Enter keeps it, Escape does not.",
  promised: "promised",
  takes: (job, others) => \`\${job} takes these along: \${others.join(", ")}.\`,
  alone: "Nothing else has to move.",
  ends: (day) => \`The close is signed on \${day}.\`,
  late: (days) => \`Working days later than promised: \${days}\`,
  onTime: "On the promised day",
  spare: (days) => \`Working days to spare: \${days}\`,
  reset: "Put it back",
  empty: "No job yet",
}

export function Close({ plan }: { plan: SpanJob[] }) {
  const [jobs, setJobs] = React.useState(plan)
  return (
    <WorkSpan
      label="Closing December"
      value={jobs}
      onValueChange={setJobs}
      original={plan}
      from="2026-12-28"
      length={13}
      closed={["2027-01-01"]}
      promised="2027-01-11"
      locale="en"
      labels={labels}
    />
  )
}`,
    },
    {
      title: "A plan that is deleted with one press",
      kind: "bad",
      violates: "confirm-destructive",
      code: `import { Button } from "@/components/ui/button"

export function ClearPlan({ clear }: { clear: () => void }) {
  return <Button variant="destructive" onClick={clear}>Delete the plan</Button>
}`,
    },
  ],
  checks: ["confirm-destructive"],
  dependencies: ["cn"],
  registryDependencies: ["button", "rolling-number", "theme"],
  lib: ["day-range", "draw", "names", "plate", "pull", "time", "use-size", "work-days"],
  screen: { unavailable: "What is moved has to be written down by the app." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

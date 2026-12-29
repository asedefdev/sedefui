import { defineItem } from "@sedef/rules"

const about =
  "How full everybody is, week by week. Work lies on a bed as long as what somebody can do, and what is too much lies over its end. Pull a piece to somebody else."

export default defineItem({
  name: "workload",
  title: "Workload",
  kind: "component",
  group: "Process",
  version: "0.1.0",
  tier: "pro",
  summary: about,
  keywords: [
    "capacity",
    "resource planning",
    "resource management",
    "utilization",
    "allocation",
    "team planner",
    "overbooked",
    "who is free",
    "assign work",
    "staffing",
  ],
  useWhen: [
    "Work has to be given to somebody, and the question is who still has room.",
    "Somebody has too much, and a piece of it has to go to somebody else, a person or an agent.",
  ],
  avoidWhen: [
    { when: "Jobs wait for each other and have to be over by a day.", use: "Work Span." },
    { when: "Shifts have fixed hours.", use: "Roster." },
    { when: "Somebody is away and others stand in.", use: "Stand-in." },
  ],
  parts: [{ name: "Workload", description: about }],
  variants: [
    {
      prop: "people[].hours",
      value: "40, or one number for each week",
      meaning: "What somebody can do. Take holidays off it, and a week without a number is a week off.",
    },
    {
      prop: "work[].can",
      value: "ids",
      meaning: "Who can do it. The others say that they cannot, and it cannot be dropped there.",
    },
    {
      prop: "labels.nobody",
      value: "text",
      meaning: "A first row for work that nobody has yet, which is work with an empty who.",
    },
    { prop: "onMove", value: "none", meaning: "It is only looked at." },
  ],
  accessibility: [
    "Enter takes a piece of work, the up and down arrows go to somebody else, Enter gives it and Escape puts it back.",
    "Nobody has to pull: a press on the work and a press on a name do the same.",
    "Who has room and who has too much is a sentence. The amber of a name only helps to find it.",
    "While a piece is held, every row says what it would mean there.",
    "Show one team. With more than about thirty people, let them be filtered above it.",
  ],
  examples: [
    {
      title: "The work of a team",
      kind: "good",
      code: `import * as React from "react"
import { Workload, type WorkloadLabels, type WorkloadPerson, type WorkloadWork } from "@/components/ui/workload"

const weeks = ["2027-01-04", "2027-01-11", "2027-01-18", "2027-01-25"]

export function TeamWork({ people, work, give, labels }: {
  people: WorkloadPerson[]; work: WorkloadWork[]; give: (id: string, who: string) => void; labels: WorkloadLabels
}) {
  const [week, setWeek] = React.useState(weeks[0]!)
  return (
    <Workload
      label="Work of the finance team" people={people} work={work} weeks={weeks} week={week} onWeekChange={setWeek}
      onMove={give} format={(hours) => hours + " h"} locale="en-GB" labels={labels}
    />
  )
}`,
    },
    {
      title: "Red by hand for a full week",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Workload, type WorkloadProps } from "@/components/ui/workload"

export function TeamWork(props: WorkloadProps) {
  return <Workload {...props} className="bg-red-50" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "avatar", "rolling-number"],
  lib: ["carry", "draw", "loads", "names", "plate", "pull", "rove", "time"],
  screen: {
    parts: [
      {
        name: "Workload",
        children: "none",
        events: [],
        props: {
          label: {
            type: "text",
            required: true,
            maxLength: 80,
            description: "What it shows, such as Work of the finance team.",
          },
          source: {
            type: "source",
            required: true,
            description: "The people with their hours, the weeks, and the work of each, as the app knows them.",
          },
        },
      },
    ],
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

import { defineItem } from "@sedef/rules"

const about =
  "The hours of a week, by job and day. Type them or pull a cell, which is as long as the day. What the calendar proposes is faint, and becomes yours with one press."

export default defineItem({
  name: "time-sheet",
  title: "Time Sheet",
  kind: "component",
  group: "Process",
  version: "0.1.0",
  tier: "pro",
  summary: about,
  keywords: [
    "timesheet",
    "time tracking",
    "hours worked",
    "weekly hours",
    "billable hours",
    "log time",
    "time entry",
    "project hours",
    "calendar suggestions",
    "attendance",
  ],
  useWhen: [
    "People write down once a week how many hours went into which job.",
    "A calendar or an agent can propose hours, and a person has to agree to each of them.",
  ],
  avoidWhen: [
    { when: "Shifts are planned ahead.", use: "Roster." },
    { when: "Work is given to people by how much room they have.", use: "Workload." },
    { when: "One time of day is asked for.", use: "Time Field." },
  ],
  parts: [{ name: "TimeSheet", description: about }],
  variants: [
    {
      prop: "proposals",
      value: "list",
      meaning:
        "Faint hours with where they come from. They are not counted until a person takes them. A 0 sends one away.",
    },
    {
      prop: "hours",
      value: "8, or one number for each day",
      meaning: "How long a day is. A day with 0, or without a number, is off and asks for nothing.",
    },
    { prop: "step", value: "0.5", meaning: "The steps in which a cell is pulled. Typing is free." },
    { prop: "onValueChange", value: "none", meaning: "It is only looked at." },
  ],
  accessibility: [
    "The arrow keys go from cell to cell. Enter takes what is proposed and goes down, Delete writes 0.",
    "It reads 1.5, 1,5, 1:30, 1h30 and 90m.",
    "A proposal says in its name that it is one, and where it comes from.",
    "Never write a proposal into value yourself. The hours are what a person has said.",
  ],
  examples: [
    {
      title: "The hours of a week",
      kind: "good",
      code: `import * as React from "react"
import { TimeSheet, type TimeSheetProps } from "@/components/ui/time-sheet"

export function MyWeek({ jobs, proposals, labels }: Pick<TimeSheetProps, "jobs" | "proposals" | "labels">) {
  const [value, setValue] = React.useState<TimeSheetProps["value"]>({})
  return (
    <TimeSheet
      label="Hours of the week" jobs={jobs} proposals={proposals} today="2027-02-12" hours={8}
      days={["2027-02-08", "2027-02-09", "2027-02-10", "2027-02-11", "2027-02-12"]}
      value={value} onValueChange={setValue} format={(hours) => hours + " h"} locale="en-GB" labels={labels}
    />
  )
}`,
    },
    {
      title: "Yellow by hand for a week that is not full",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { TimeSheet, type TimeSheetProps } from "@/components/ui/time-sheet"

export function MyWeek(props: TimeSheetProps) {
  return <TimeSheet {...props} className="bg-yellow-50" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "button", "rolling-number"],
  lib: ["draw", "hours", "masks", "plate", "pull", "rove", "time"],
  screen: {
    parts: [
      {
        name: "TimeSheet",
        children: "none",
        events: [],
        props: {
          label: {
            type: "text",
            required: true,
            maxLength: 80,
            description: "What it shows, such as Hours of the week.",
          },
          source: {
            type: "source",
            required: true,
            description: "The jobs, the days, and the hours that were written, as the app knows them.",
          },
        },
      },
    ],
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

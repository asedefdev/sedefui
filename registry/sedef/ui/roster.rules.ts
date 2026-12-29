import { defineItem } from "@sedef/rules"

const about =
  "Everybody's days as one bed, with shifts as long as they are, so that the rest between them can be seen. Pull a shift to another day or person, and what would no longer fit is said before it lies there."

export default defineItem({
  name: "roster",
  title: "Roster",
  kind: "component",
  group: "Process",
  version: "0.1.0",
  tier: "pro",
  summary: about,
  keywords: [
    "shift planning",
    "shift schedule",
    "rota",
    "duty roster",
    "staff schedule",
    "rest time",
    "night shift",
    "on call",
    "workforce",
    "who works when",
  ],
  useWhen: [
    "People work in shifts, and somebody plans who works when.",
    "A shift has nobody yet, and the plan has to say who can take it without breaking a rule.",
  ],
  avoidWhen: [
    { when: "Work is counted in hours a week and has no fixed time.", use: "Workload." },
    { when: "Meetings of a day or a week are shown.", use: "Schedule." },
    { when: "Hours that were worked are written down.", use: "Time Sheet." },
  ],
  parts: [{ name: "Roster", description: about }],
  variants: [
    {
      prop: "rules",
      value: "rest, needs",
      meaning:
        "The least hours between two shifts, and how many people have to be there. What is left out is not looked at.",
    },
    {
      prop: "people[]",
      value: "away, most",
      meaning: "Days on which somebody is not there, and the most hours of the days that are shown.",
    },
    {
      prop: "shifts[].who",
      value: "empty",
      meaning: "Nobody has it yet. It lies in the first row and is not counted.",
    },
    { prop: "onMove", value: "none", meaning: "It is only looked at." },
  ],
  accessibility: [
    "The arrow keys take a shift to another day or person, Enter puts it down and Escape puts it back.",
    "Nobody has to pull: a press on the shift and a press on a day do the same.",
    "A line above the days says what the number on a shift means. Pointing at a kind leaves only its shifts, and a press keeps it so.",
    "What does not fit is a sentence with a name and a day. A press on it goes to the shift.",
    "It says what would not fit and never forbids it. onMove gets the problems, and the app decides.",
    "Laws differ by country and by contract. Give the rules that hold for these people.",
  ],
  examples: [
    {
      title: "The shifts of a warehouse",
      kind: "good",
      code: `import { Roster, type RosterProps } from "@/components/ui/roster"

export function WarehouseShifts({ people, shifts, move, labels }: Pick<RosterProps, "people" | "shifts" | "labels"> & {
  move: NonNullable<RosterProps["onMove"]>
}) {
  return (
    <Roster
      label="Shifts of the warehouse" people={people} shifts={shifts} from="2027-01-04" onMove={move}
      rules={{ rest: 11, needs: [{ name: "Early", start: "06:00", people: 2 }] }}
      format={(hours) => hours + " h"} locale="en-GB" labels={labels}
    />
  )
}`,
    },
    {
      title: "Red by hand for a broken rule",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Roster, type RosterProps } from "@/components/ui/roster"

export function WarehouseShifts(props: RosterProps) {
  return <Roster {...props} className="bg-red-50" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "avatar", "rolling-number"],
  lib: ["carry", "draw", "lanes", "names", "pull", "roster", "time"],
  screen: {
    parts: [
      {
        name: "Roster",
        children: "none",
        events: [],
        props: {
          label: {
            type: "text",
            required: true,
            maxLength: 80,
            description: "What it shows, such as Shifts of the warehouse.",
          },
          source: {
            type: "source",
            required: true,
            description: "The people, their shifts and the rules, as the app knows them.",
          },
        },
      },
    ],
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

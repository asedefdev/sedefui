import { defineItem } from "@sedef/rules"

const about =
  "One goal and what carries it. Each part is as high as it is heavy and filled as far as it is, so what is empty is what is missing. Press a part to look into it."

export default defineItem({
  name: "goals",
  title: "Goals",
  kind: "component",
  group: "Process",
  version: "0.1.0",
  tier: "pro",
  summary: about,
  keywords: [
    "okr",
    "objectives",
    "key results",
    "goal tree",
    "alignment",
    "confidence",
    "check-in",
    "quarter goals",
    "strategy",
    "on track",
  ],
  useWhen: [
    "Goals carry each other, and people ask what their work is for, or what holds the goal above it back.",
    "Somebody has to say whether a goal will be reached, next to what the numbers say.",
  ],
  avoidWhen: [
    { when: "There is one number and a day by which it has to be reached.", use: "Target." },
    { when: "Jobs wait for each other over time.", use: "Work Plan." },
    { when: "A tree is only looked through or sorted.", use: "Tree List." },
  ],
  parts: [{ name: "Goals", description: about }],
  variants: [
    {
      prop: "goal.parts",
      value: "none",
      meaning: "Nothing carries it, so it has its own progress, and measure says it in its own words.",
    },
    { prop: "goal.weight", value: "number", meaning: "How much it carries, next to the others. 1 unless it is given." },
    { prop: "since", value: "a day", meaning: "The last look. Without it, it does not say what changed." },
    {
      prop: "onSay, canSay",
      value: "functions",
      meaning: "Who a goal belongs to can say how sure they are. Without onSay it is only looked at.",
    },
  ],
  accessibility: [
    "Whether a goal is on track is what a person said, with a name and a day. Never work it out from the numbers.",
    "Everything that the filled parts show is also written on them.",
    "Looking into a part moves the focus to its title, and the way back returns it to the part.",
    "Give a goal at most about seven parts. More cannot be told apart by their weight.",
  ],
  examples: [
    {
      title: "The goals of a quarter",
      kind: "good",
      code: `import * as React from "react"
import { Goals, type GoalsProps } from "@/components/ui/goals"

export function QuarterGoals({ goal, me, say, labels }: Pick<GoalsProps, "goal" | "labels"> & {
  me: string; say: NonNullable<GoalsProps["onSay"]>
}) {
  const [open, setOpen] = React.useState(goal.id)
  return (
    <Goals
      label="Goals of the first quarter" goal={goal} open={open} onOpenChange={setOpen}
      from="2027-01-01" to="2027-03-31" today="2027-02-12" since="2027-01-29"
      onSay={say} canSay={({ who }) => who === me} locale="en-GB" labels={labels}
    />
  )
}`,
    },
    {
      title: "Green by hand for a goal that goes well",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Goals, type GoalsProps } from "@/components/ui/goals"

export function QuarterGoals(props: GoalsProps) {
  return <Goals {...props} className="bg-green-50" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "avatar", "dropdown-menu", "rolling-number"],
  lib: ["choice", "day-range", "goals", "names", "time", "use-once", "who"],
  screen: {
    parts: [
      {
        name: "Goals",
        children: "none",
        events: [],
        props: {
          label: {
            type: "text",
            required: true,
            maxLength: 80,
            description: "What it shows, such as Goals of the first quarter.",
          },
          source: {
            type: "source",
            required: true,
            description: "The goal at the top with everything that carries it, as the app knows it.",
          },
        },
      },
    ],
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "target",
  title: "Target",
  kind: "component",
  group: "Numbers",
  version: "0.1.1",
  tier: "free",
  summary:
    "How much is reached, and where today's pace leads. The target can be pulled, to see what another one would ask for.",
  keywords: [
    "goal",
    "quota",
    "progress to goal",
    "run rate",
    "burn up",
    "okr",
    "sales target",
    "on track",
    "budget",
    "gauge",
  ],
  useWhen: [
    "Something has to be reached by a day, and people ask whether it will be.",
    "Several targets stand below each other, and the late ones should be seen.",
  ],
  avoidWhen: [
    { when: "It is an allowance that is used up.", use: "Usage." },
    { when: "The way there matters more than the end.", use: "Trend." },
    { when: "It is only time that runs.", use: "Time Left." },
  ],
  parts: [
    {
      name: "Target",
      description:
        "The amount, the bar with its target, and a sentence on which day it is reached or how much will be missing.",
    },
    { name: "TargetLine", description: "The same in one line, for many targets below each other." },
  ],
  variants: [
    {
      prop: "onValueChange",
      value: "set",
      meaning:
        "The target can be pulled. It only shows what another one would ask for, so save it with a button of your own.",
    },
    {
      prop: "paces",
      value: "two or three",
      meaning: "People choose what the pace is measured over. With one there is no choice.",
    },
    {
      prop: "plan",
      value: "number",
      meaning: "A mark for what should have come in by today. It need not be an even share of the target.",
    },
    { prop: "step", value: "number", meaning: "The target is pulled in these steps." },
  ],
  accessibility: [
    "The target is a slider with a name. The arrow keys move it by one step.",
    "What is missing is said in words. The amber of a line only helps to find it.",
    "A percentage says less than a day and an amount, so there is none.",
  ],
  examples: [
    {
      title: "Revenue of a year",
      kind: "good",
      code: `import * as React from "react"
import { Target, type TargetLabels } from "@/components/ui/target"

const euro = new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR", notation: "compact" })
const labels: TargetLabels = {
  of: (target) => \`of \${target}\`, done: "The target is reached.", pace: "Pace of", plan: "the plan for today", target: "target",
  early: ({ date, days }) => \`At this pace it is reached on \${date}, \${days} days early.\`,
  short: ({ date, end, gap }) => \`At this pace it ends at \${end} on \${date}, \${gap} short.\`,
  perDay: ({ now, needs, isEnough }) => \`\${now} comes in on a day. \${needs ? (isEnough ? \`\${needs} would be enough.\` : \`It would take \${needs}.\`) : ""}\`,
}

export function Revenue({ done, agreed, today }: { done: number; agreed: number; today: string }) {
  const [target, setTarget] = React.useState(agreed)
  return (
    <Target
      label="Revenue, fiscal 2027" to="2027-03-31" today={today} done={done} value={target} onValueChange={setTarget} step={500000}
      paces={[{ id: "days", name: "Last 30 days", perDay: 154000 }, { id: "year", name: "Whole year", perDay: 178000 }]}
      format={(value) => euro.format(value)} locale="en-GB" labels={labels}
    />
  )
}`,
    },
    {
      title: "A color by hand for being late",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { TargetLine, type TargetLineProps } from "@/components/ui/target"

export function Germany(props: TargetLineProps) {
  return <TargetLine {...props} className="bg-red-50" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "rolling-number", "segmented-control"],
  lib: ["draw", "rove", "time"],
  screen: {
    parts: [
      {
        name: "Target",
        children: "none",
        events: [],
        props: {
          label: {
            type: "text",
            required: true,
            maxLength: 80,
            description: "What is counted, such as Revenue, fiscal 2027.",
          },
          source: {
            type: "source",
            required: true,
            description: "How much is reached, the target, its last day and the pace, as the app counts them.",
          },
        },
      },
      {
        name: "TargetLine",
        children: "none",
        events: [],
        props: {
          label: { type: "text", required: true, maxLength: 40, description: "What is counted, such as Germany." },
          source: {
            type: "source",
            required: true,
            description: "How much is reached, the target, its last day and the pace, as the app counts them.",
          },
        },
      },
    ],
  },
  changelog: [
    {
      version: "0.1.1",
      notes: "Amounts with cents no longer say that the target is reached a day too late, or that a crumb is missing.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

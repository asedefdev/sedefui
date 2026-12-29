import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "alarm-line",
  title: "Alarm Line",
  kind: "component",
  group: "Build",
  version: "0.1.0",
  tier: "pro",
  summary:
    "A limit that is pulled over the past. It says at once how often it would have rung, and how often at night, before anybody is called for real.",
  keywords: [
    "alert threshold",
    "alarm rule",
    "alert backtest",
    "monitoring",
    "on call",
    "alert fatigue",
    "threshold editor",
    "notification rule",
    "limit line",
    "sensor alarm",
  ],
  useWhen: [
    "Somebody decides when people are called, and there is a past to try it on.",
    "An alarm rings too often, and a better limit has to be found.",
  ],
  avoidWhen: [
    { when: "A number is chosen and there is no past, such as a budget.", use: "Slider or Money Field." },
    { when: "A rule has several conditions.", use: "Conditions." },
    { when: "The numbers only have to be read.", use: "Trend." },
    { when: "An agent may spend only so much.", use: "Agent Spending." },
  ],
  parts: [
    {
      name: "AlarmLine",
      description:
        "A limit that is pulled over the past. It says at once how often it would have rung, and how often at night, before anybody is called for real.",
    },
  ],
  variants: [
    {
      prop: "when",
      value: '"below"',
      meaning: "Rings when the value falls under the limit, such as the room left on a disk.",
    },
    {
      prop: "lasting",
      value: "20",
      meaning: "So many minutes it has to last. What is shorter turns pale. This often helps more than a higher limit.",
    },
    {
      prop: "saved",
      value: "{ limit: 70 }",
      meaning: "What is set now. It is marked at the edge, and its count is said as well.",
    },
    { prop: "often", value: "3", meaning: "With more rings than this in a week a sentence says that it is too many." },
    {
      prop: "children",
      value: "a control",
      meaning: "What else belongs to the rule, such as how long it has to last. The app passes it back as lasting.",
    },
  ],
  accessibility: [
    "The edge is a slider. The arrow keys move it by a step, Page Up and Page Down by ten, Home and End to the ends. Escape during a pull puts it back.",
    "With each step the limit is read with how often it would have rung, by day and at night.",
    "The drawing is for the eye. Everything it shows is also said: the counts, the last time, and the furthest value.",
    "It changes nothing by itself. The app saves the new limit, with a button that says so.",
    "Give the past on the clock of the people who are called, because their night is the one that counts.",
  ],
  examples: [
    {
      title: "When somebody is called about a server",
      kind: "good",
      code: `import * as React from "react"
import { AlarmLine, type AlarmLineLabels, type Readings } from "@/components/ui/alarm-line"

const labels: AlarmLineLabels = {
  limit: "Rings above", over: (weeks) => \`In the last \${weeks} weeks\`, times: (count) => \`\${count} times\`, day: "By day", night: "At night",
  last: (day, time, length, most) => \`Last on \${day} at \${time}, for \${length}, up to \${most}.\`,
  never: (most) => \`It would not have rung once. The highest was \${most}.\`,
  tooOften: (aWeek) => \`About \${aWeek} a week. After a while nobody looks any more.\`,
  saved: (limit, count) => \`Now set to \${limit}: \${count} times.\`,
}

export function CallSomebody({ load, saved }: { load: Readings; saved: number }) {
  const [limit, setLimit] = React.useState(saved)
  return (
    <AlarmLine
      label="When to call somebody" readings={load} value={limit} onValueChange={setLimit} min={0} max={100}
      saved={{ limit: saved }} often={3} say={(value) => \`\${value}%\`} locale="en-GB" labels={labels}
    />
  )
}`,
    },
    {
      title: "A red alarm that shouts before anything has happened",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { AlarmLine, type AlarmLineProps } from "@/components/ui/alarm-line"

export function CallSomebody(props: AlarmLineProps) {
  return <AlarmLine {...props} className="[&_svg]:text-[#dc2626]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["rolling-number", "theme", "unfold"],
  lib: ["alarm", "draw", "pull", "time", "use-size"],
  screen: {
    unavailable: "It decides when people are called. An agent proposes a limit and says how often it would have rung.",
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

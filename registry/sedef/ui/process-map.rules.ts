import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "process-map",
  title: "Process Map",
  kind: "component",
  group: "Process",
  version: "0.1.0",
  tier: "pro",
  summary: "The way of the work. A step is as wide as what waits in it, one dot for each, dark when it waits too long.",
  keywords: [
    "bottleneck",
    "process mining",
    "throughput",
    "queue",
    "work in progress",
    "flow",
    "lead time",
    "pipeline",
    "operations",
    "backlog",
    "flow diagram",
    "flowchart",
  ],
  useWhen: [
    "Work goes through the same steps every day, and somebody has to see where it piles up.",
    "People ask why it takes so long.",
  ],
  avoidWhen: [
    { when: "People move the pieces of work themselves.", use: "Board." },
    { when: "One piece of work and its way are shown.", use: "Approval Path or Timeline." },
    { when: "The numbers over time matter more than the step.", use: "Chart." },
  ],
  parts: [
    {
      name: "ProcessMap",
      description:
        "The way of the work. A step is as wide as what waits in it, one dot for each, dark when it waits too long. The app gives the numbers of each step, and why it is so. The first line says where work piles up. aside goes back in time, and action does something about the step that is looked at.",
    },
  ],
  variants: [
    { prop: "value", value: "undefined", meaning: "It looks at the step where most piles up." },
    {
      prop: "action",
      value: "undefined",
      meaning: "Nothing can be done here. Its room stays, so nothing moves when another step is chosen.",
    },
  ],
  accessibility: [
    "The steps are one group: Tab goes into it, and the arrow keys go through it.",
    "Each step says how many wait and how many of them wait too long. The dots are only for the eye.",
    "Three to eight steps. Put small ones together.",
    "Above 260 pieces one dot stands for two, five, ten and so on. labels.total has to say so.",
    "When something is handed on, change the numbers a few at a time, so that it can be seen going.",
  ],
  examples: [
    {
      title: "From the request to the invoice",
      kind: "good",
      code: `import * as React from "react"
import { ProcessMap, type ProcessMapLabels, type ProcessStep } from "@/components/ui/process-map"

const labels: ProcessMapLabels = {
  steps: "Steps",
  piles: (step) => \`Work piles up at \${step.name.toLowerCase()}\`,
  flows: "Nothing piles up",
  total: (total, each) => \`\${total} requests on their way, \${each === 1 ? "one dot each" : \`one dot for \${each}\`}\`,
  day: (step) => \`\${step.in} in, \${step.out} out\`,
  waiting: (waiting, late) => \`\${waiting} wait, \${late} of them too long\`,
  wait: (days, step) => \`One waits \${days.toFixed(1)} days at \${step.name.toLowerCase()}. It should be \${step.usual}.\`,
}

export function Purchasing({ steps }: { steps: ProcessStep[] }) {
  const [at, setAt] = React.useState<string>()
  return <ProcessMap steps={steps} value={at} onValueChange={setAt} locale="en" labels={labels} />
}`,
    },
    {
      title: "Steps made of buttons that only have an icon",
      kind: "bad",
      violates: "icon-button-name",
      code: `import { Button } from "@/components/ui/button"
import { PackageIcon, TruckIcon } from "lucide-react"

export function Steps({ show }: { show: (step: string) => void }) {
  return (
    <div>
      <Button variant="ghost" size="icon" onClick={() => show("order")}><PackageIcon /></Button>
      <Button variant="ghost" size="icon" onClick={() => show("deliver")}><TruckIcon /></Button>
    </div>
  )
}`,
    },
  ],
  checks: ["icon-button-name"],
  dependencies: ["cn"],
  registryDependencies: ["rolling-number", "theme"],
  lib: ["plate", "rove"],
  screen: { unavailable: "Its numbers come from the work of the app, day by day." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

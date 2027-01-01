import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "work-plan",
  title: "Work Plan",
  kind: "component",
  group: "Agent",
  version: "0.1.2",
  tier: "free",
  summary:
    "What an agent is going to do, before it does it. A step that is taken out is not done, and a step that is added has somebody who does it.",
  keywords: [
    "plan",
    "agent plan",
    "steps",
    "todo list",
    "approve a plan",
    "before it starts",
    "task breakdown",
    "human in the loop",
    "delegate steps",
  ],
  useWhen: [
    "An agent has made a plan, and a person should read and change it before anything happens.",
    "Some of the steps are done by people and some by agents.",
  ],
  avoidWhen: [
    { when: "The work is already going on and people follow it.", use: "Agent Run." },
    { when: "One sentence is enough to give the work away.", use: "Handoff." },
    { when: "The steps have times and depend on each other over weeks.", use: "Work Span." },
    { when: "It is a list of things to do without an agent.", use: "Due List." },
  ],
  parts: [
    {
      name: "WorkPlan",
      description: "What was asked for, the steps with who does them, and one sentence on what follows from the plan.",
    },
  ],
  variants: [
    {
      prop: "needs",
      value: "ids of other steps",
      meaning:
        "The step cannot work without them. When one is taken out or comes later, the step says so and the plan cannot start.",
    },
    {
      prop: "out",
      value: "true",
      meaning:
        "The step is struck through and not done. It stays where it was, so that everybody sees what was left out.",
    },
    {
      prop: "onAdd",
      value: "set",
      meaning: "The person can write a step of their own at the end. Give it somebody who does it, usually the person.",
    },
    {
      prop: "at",
      value: "the id of a step",
      meaning: "The work has begun, and the plan cannot be changed until it is stopped.",
    },
    {
      prop: "steps",
      value: "about 20 at most",
      meaning: "Nobody reads more than that before saying yes. Let the agent put small steps together.",
    },
  ],
  accessibility: [
    "The handle of a step can be dragged, and the arrow keys move the step. The focus stays on it.",
    "A step that cannot work says why in words, and not only by its color.",
    "The app can ask findTroubles which steps cannot work, and say how many there are.",
  ],
  examples: [
    {
      title: "A plan for the payments of a month",
      kind: "good",
      code: `import * as React from "react"
import { findTroubles, WorkPlan, type WorkPlanDoer, type WorkPlanLabels, type WorkPlanStep } from "@/components/ui/work-plan"

const labels: WorkPlanLabels = {
  move: (step) => \`Move \${step}. The arrow keys move it.\`,
  takeOut: (step) => \`Take \${step} out\`,
  putBack: (step) => \`Do \${step} after all\`,
  doer: (step, doer) => \`\${step} is done by \${doer}. Press to change.\`,
  trouble: (needed, why) => (why === "out" ? \`Needs “\${needed}”, which is out\` : \`Needs “\${needed}” first\`),
  out: "Will not be done",
  add: "Add a step of your own",
  start: "Start",
  stop: "Stop and change",
}

export function PaymentPlan({ plan, doers, at, start, stop }: { plan: WorkPlanStep[]; doers: WorkPlanDoer[]; at?: string; start: (steps: WorkPlanStep[]) => void; stop: () => void }) {
  const [steps, setSteps] = React.useState(plan)
  const troubles = findTroubles(steps).length
  return (
    <WorkPlan
      title="Get the December payments ready"
      status={at ? "It has begun" : "Nothing has been done yet"}
      steps={steps}
      onStepsChange={setSteps}
      doers={doers}
      onAdd={(title) => setSteps([...steps, { id: crypto.randomUUID(), title, note: "You added it", doer: "you" }])}
      at={at}
      summary={\`\${steps.filter((one) => !one.out).length} steps\`}
      note={troubles ? \`\${troubles} cannot work like this\` : "Every step has what it needs"}
      onStart={() => start(steps)}
      onStop={stop}
      locale="en-GB"
      labels={labels}
    />
  )
}`,
    },
    {
      title: "Two ways to start that look the same",
      kind: "bad",
      violates: "single-primary",
      code: `import { Button } from "@/components/ui/button"

export function PlanFooter({ start, startAll }: { start: () => void; startAll: () => void }) {
  return (
    <div>
      <Button onClick={start}>Start</Button>
      <Button onClick={startAll}>Start and do not ask again</Button>
    </div>
  )
}`,
    },
  ],
  checks: ["single-primary"],
  dependencies: ["cn"],
  registryDependencies: ["avatar", "button", "dropdown-menu", "rolling-number", "theme"],
  lib: ["names", "plate", "reorder", "time"],
  screen: { unavailable: "A plan is work that somebody has to say yes to, and the app starts it." },
  changelog: [
    { version: "0.1.2", notes: "On a phone with much larger text, its buttons stay on the screen." },
    {
      version: "0.1.1",
      notes:
        "On a phone every step shows its whole name, the whole reason why it cannot work, and how long it takes. The reason has the width of the row. Where there is a finger instead of a mouse, the handle can always be seen, and the buttons are easier to hit.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

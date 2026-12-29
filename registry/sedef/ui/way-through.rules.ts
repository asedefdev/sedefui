import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "way-through",
  title: "Way Through",
  kind: "component",
  group: "Numbers",
  version: "0.1.0",
  tier: "pro",
  summary:
    "How many come to the end of a way, step by step. The plates are as large as those still in it, and each step says where the lost ones went.",
  keywords: [
    "funnel chart",
    "conversion",
    "drop off",
    "pipeline",
    "stages",
    "applicants",
    "leads",
    "onboarding",
    "completion rate",
    "yield",
  ],
  useWhen: [
    "Applications, orders or leads pass the same steps in the same order, and some do not come to the end.",
    "People ask at which step most are lost, and why.",
    "Some have not decided yet, and must not be counted as lost.",
  ],
  avoidWhen: [
    { when: "The steps belong to one record.", use: "Steps or Approval Path." },
    { when: "They go different ways, and not one after the other.", use: "Money Flow." },
    { when: "The steps add something as well as take it away.", use: "Bridge." },
    { when: "The question is how many remain month after month.", use: "Return Table." },
  ],
  parts: [
    {
      name: "WayThrough",
      description:
        "The share that came to the end, the steps on one bed, and beside them where those went that did not come to the chosen step.",
    },
  ],
  variants: [
    {
      prop: "steps[].waiting",
      value: "a number",
      meaning: "Those who may still come. They are drawn as half a plate and are not lost.",
    },
    {
      prop: "steps[].lost",
      value: "reasons",
      meaning:
        "The largest have a line each. What they do not add up to stands there as the rest, so the numbers always agree.",
    },
    { prop: "steps", value: "two to eight", meaning: "Put small steps together before that." },
  ],
  accessibility: [
    "The steps are one radio group. The arrow keys go through them, and each says its name, its number and its share.",
    "Where those that were lost went is read out when a step is chosen.",
    "The lost part is told apart by its place above the plate and by its number, and not only by how dark it is.",
    "In little room each step is a row, high enough for a finger.",
  ],
  examples: [
    {
      title: "Applications for a job",
      kind: "good",
      code: `import * as React from "react"
import { type WayStep, WayThrough, type WayThroughLabels } from "@/components/ui/way-through"

const labels: WayThroughLabels = {
  end: ({ count, all }) => \`\${count} of \${all} came to the end.\`,
  most: ({ from, to }) => \`Most were lost between \${from} and \${to}.\`,
  lost: ({ count, all, to }) => \`\${count} of \${all} were lost before \${to}.\`,
  rest: "Other, or no reason given", waiting: "Still on their way",
  choose: "Choose a step to see where the others went.",
}

export function Applications({ steps }: { steps: WayStep[] }) {
  const [step, setStep] = React.useState<string>()
  return (
    <WayThrough
      label="Applications for driver, Rotterdam" steps={steps} locale="en-GB" labels={labels}
      value={step} onValueChange={setStep} empty="Nobody has applied yet."
    />
  )
}`,
    },
    {
      title: "A color for each step",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { WayThrough, type WayThroughProps } from "@/components/ui/way-through"

export function Applications(props: WayThroughProps) {
  return <WayThrough {...props} className="[&_[role=radio]:nth-child(2)]:bg-[#f97316]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "rolling-number"],
  lib: ["plate", "rove"],
  screen: {
    parts: [
      {
        name: "WayThrough",
        children: "none",
        events: [],
        props: {
          label: { type: "text", required: true, maxLength: 80, description: "Says whose way it is." },
          source: {
            type: "source",
            required: true,
            description:
              "The steps with their numbers and reasons, as the app counts them. An agent cannot give numbers of its own.",
          },
        },
      },
    ],
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

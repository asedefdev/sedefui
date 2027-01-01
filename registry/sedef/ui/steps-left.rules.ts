import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "steps-left",
  title: "Steps Left",
  kind: "component",
  group: "Navigation",
  version: "0.1.1",
  tier: "free",
  summary:
    "What is left to do before something works, in any order. It counts what is left, says how long it takes, and whose turn it is.",
  keywords: [
    "checklist",
    "setup checklist",
    "onboarding",
    "getting started",
    "to do before",
    "progress list",
    "activation",
    "first steps",
  ],
  useWhen: [
    "Something works only once several things are done, and their order does not matter, such as before the first payment.",
    "The things are done on different pages and on different days, and people come back to see what is left.",
    "Some of it has to be done by somebody else. Pass waits.",
  ],
  avoidWhen: [
    {
      when: "The steps must be done in order, inside one task.",
      use: "Stepper. It says where somebody is on a way. Steps Left says what is still missing.",
    },
    { when: "It shows what already happened, with times.", use: "Timeline." },
    { when: "An agent does the steps.", use: "Agent Run." },
    { when: "There is only one thing to do.", use: "Empty, or a Button where the thing belongs." },
  ],
  parts: [
    {
      name: "StepsLeft",
      description:
        "What is left to do before something works, in any order. It counts what is left, says how long it takes, and whose turn it is.",
    },
  ],
  variants: [
    { prop: "isDone", value: "true", meaning: "On a step: it is done. It stays in its place, quiet." },
    {
      prop: "waits",
      value: '"Omar Haddad has to allow it, asked yesterday"',
      meaning: "On a step: somebody else has to do it. Its minutes do not count, and its button is for reminding them.",
    },
    { prop: "onAction", value: "async (id) => {}", meaning: "While the promise runs, the button is busy." },
    { prop: "heading", value: "2 to 4", meaning: "The heading level that fits the page around it." },
  ],
  accessibility: [
    "What is left is read out when it changes.",
    "Tab goes from button to button, and the step that is reached becomes the next one. The name of the step is read with its button.",
    "Take the list away once everything is done and somebody has seen it. Do not leave a list of done things on a page.",
  ],
  examples: [
    {
      title: "Before the first payment",
      kind: "good",
      code: `import { type StepLeft, StepsLeft } from "@/components/ui/steps-left"

const labels = {
  left: (steps: number, minutes: number) => minutes ? \`\${steps} left, about \${minutes} minutes\` : \`\${steps} left, none of them yours\`,
  ready: "Everything is ready",
  minutes: (minutes: number) => \`\${minutes} min\`,
  done: "Done",
}

export function Setup({ steps, open }: { steps: StepLeft[]; open: (id: string) => void }) {
  return <StepsLeft title="Before the first payment" steps={steps} onAction={open} labels={labels} heading={2} />
}`,
    },
    {
      title: "Two main buttons beside it",
      kind: "bad",
      violates: "single-primary",
      code: `import { Button } from "@/components/ui/button"
import { type StepLeft, StepsLeft } from "@/components/ui/steps-left"

const labels = {
  left: (steps: number, minutes: number) => minutes ? \`\${steps} left, about \${minutes} minutes\` : \`\${steps} left, none of them yours\`,
  ready: "Everything is ready",
  minutes: (minutes: number) => \`\${minutes} min\`,
  done: "Done",
}

export function Setup({ steps, open, skip }: { steps: StepLeft[]; open: (id: string) => void; skip: () => void }) {
  return (
    <section>
      <StepsLeft title="Before the first payment" steps={steps} onAction={open} labels={labels} />
      <Button onClick={skip}>Skip</Button>
      <Button onClick={() => open("help")}>Get help</Button>
    </section>
  )
}`,
    },
  ],
  checks: ["single-primary"],
  dependencies: ["cn"],
  registryDependencies: ["button", "theme"],
  lib: ["plate"],
  screen: {
    unavailable:
      "The app knows what it needs to work, and what is done. An agent that lists its own steps uses Agent Run.",
  },
  changelog: [
    {
      version: "0.1.1",
      notes:
        "Where there is hardly any room, such as on a phone with much larger text, the button stands under the words.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

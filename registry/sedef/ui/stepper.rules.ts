import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "stepper",
  title: "Stepper",
  kind: "component",
  group: "Navigation",
  version: "0.3.0",
  tier: "free",
  summary: "Shows the steps of one long task: what is done, where the user is, and what comes next.",
  keywords: ["wizard", "steps", "progress", "multi-step form", "checkout"],
  useWhen: [
    "A task has three to six steps that must be done in order.",
    "The user can leave in the middle and needs to see where they stopped.",
  ],
  avoidWhen: [
    { when: "The steps can be done in any order.", use: "Tabs, or one page with headings." },
    { when: "There are only two steps.", use: "Two pages with a clear button between them." },
    { when: "It shows what already happened, with times.", use: "Timeline." },
  ],
  parts: [
    {
      name: "Stepper",
      description:
        'The list of steps. Needs an aria-label and a progress text such as "2 of 5", which is shown in a narrow container. Put the StepperItems directly inside.',
    },
    {
      name: "StepperItem",
      description:
        "One step. Its state is done, current, upcoming or error. Done and error need a stateLabel, and current when the user is on that step. onSelect makes it a button for going back.",
    },
    { name: "StepperTitle", description: "The name of the step." },
    {
      name: "StepperDescription",
      description:
        "One short line about the step. In a horizontal one only that of the current step is shown, beneath the bed.",
    },
  ],
  variants: [
    {
      prop: "orientation",
      value: "horizontal",
      meaning:
        "Above the form. In a narrow container the names make way for ticks and numbers, and the current one stands beneath.",
    },
    { prop: "orientation", value: "vertical", meaning: "Beside the form, or when the steps have descriptions." },
  ],
  accessibility: [
    "When the step changes, move the focus to the heading of the new step.",
    "Say done and error in words with stateLabel. The mark alone is not read.",
    "Give onSelect only to steps the user may really go back to.",
  ],
  examples: [
    {
      title: "Steps of an application",
      kind: "good",
      code: `import { Stepper, StepperItem, StepperTitle } from "@/components/ui/stepper"

export function ApplicationSteps({ goToCompany }: { goToCompany: () => void }) {
  return (
    <Stepper aria-label="Application" progress="2 of 3">
      <StepperItem state="done" stateLabel="Done" onSelect={goToCompany}><StepperTitle>Company</StepperTitle></StepperItem>
      <StepperItem state="current"><StepperTitle>Documents</StepperTitle></StepperItem>
      <StepperItem state="upcoming"><StepperTitle>Approval</StepperTitle></StepperItem>
    </Stepper>
  )
}`,
    },
    {
      title: "Steps built from raw buttons",
      kind: "bad",
      violates: "no-raw-element",
      code: `export function ApplicationSteps({ goTo }: { goTo: (step: number) => void }) {
  return (
    <div>
      <button type="button" onClick={() => goTo(1)}>1 Company</button>
      <button type="button" onClick={() => goTo(2)}>2 Documents</button>
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "rolling-number"],
  screen: {
    parts: [
      {
        name: "Stepper",
        children: "none",
        events: [],
        props: {
          label: { type: "text", required: true, description: "Names the list of steps for screen readers." },
          progress: {
            type: "text",
            required: true,
            maxLength: 24,
            description: 'Where the user is, such as "2 of 5".',
          },
          orientation: {
            type: "choice",
            options: ["horizontal", "vertical"],
            description: "The direction of the steps.",
          },
          steps: {
            type: "list",
            required: true,
            description: "The steps, in order.",
            of: {
              title: { type: "text", required: true, maxLength: 40, description: "The name of the step." },
              description: { type: "text", maxLength: 80, description: "One short line about the step." },
              state: {
                type: "choice",
                options: ["done", "current", "upcoming", "error"],
                required: true,
                description: "Where the step stands.",
              },
              stateLabel: { type: "text", maxLength: 24, description: "Says done or error in words." },
            },
          },
        },
      },
    ],
  },
  changelog: [
    { version: "0.3.0", notes: "The steps share one bed, and the plate reaches as far as the work has got." },
    { version: "0.2.0", notes: "Numbers roll to their new value, digit by digit." },
    { version: "0.1.0", notes: "First version." },
  ],
})

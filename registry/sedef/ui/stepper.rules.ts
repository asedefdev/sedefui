import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "stepper",
  title: "Stepper",
  kind: "component",
  group: "Navigation",
  version: "0.4.1",
  tier: "free",
  summary: "Shows the steps of one long task: what is done, where the user is, and what comes next.",
  keywords: [
    "wizard",
    "steps",
    "progress",
    "multi-step form",
    "checkout",
    "long-running job",
    "deployment",
    "live log",
    "step indicator",
  ],
  useWhen: [
    "A task has three to six steps that must be done in order.",
    "The user can leave in the middle and needs to see where they stopped.",
    "Something works for minutes or for half an hour in a few known steps, such as preparing a website, and people want to see that it goes on.",
  ],
  avoidWhen: [
    { when: "The steps can be done in any order.", use: "Tabs, or one page with headings." },
    { when: "There are only two steps.", use: "Two pages with a clear button between them." },
    { when: "It shows what already happened, with times.", use: "Timeline." },
    { when: "An agent works for a moment, and its steps are only known as they come.", use: "Agent Run." },
    { when: "The work can be counted, such as 214 of 640 files.", use: "Progress." },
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
        "One step. Its state is done, current, upcoming or error, and for work that goes on by itself working, stopped or offline. Only current and upcoming do without a stateLabel. onSelect makes it a button for going back. In an upright one, time stands at the end, since with locale counts by itself while the step is working, and details with detailsLabel opens a log in place.",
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
    {
      prop: "orientation",
      value: "vertical",
      meaning: "Beside the form, or when the steps have descriptions. Always for work that goes on by itself.",
    },
    { prop: "state", value: "working", meaning: "It is being done now, and light goes round its mark." },
    { prop: "state", value: "stopped", meaning: "Somebody stopped it. If it failed by itself, use error." },
    {
      prop: "state",
      value: "offline",
      meaning: "Nothing is heard of the work, so its mark and its time stand still. It may well go on.",
    },
  ],
  accessibility: [
    "When the step changes, move the focus to the heading of the new step.",
    "Say done and error in words with stateLabel. The mark alone is not read.",
    "Give onSelect only to steps the user may really go back to.",
    "The words for stopped and offline can be seen by everybody. Say what happens next, such as: No connection, the work goes on.",
    "The time does not speak while it counts. A log can be reached and scrolled with the keyboard.",
    "For people who ask for less motion, the ring does not turn but gets brighter and darker.",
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
      title: "Work of half an hour",
      kind: "good",
      code: `import { Stepper, StepperItem, StepperTitle } from "@/components/ui/stepper"

export function Preparation({ since, log, isConnected }: { since: string; log: string; isConnected: boolean }) {
  return (
    <Stepper orientation="vertical" aria-label="Your site is being prepared" progress="2 of 3">
      <StepperItem state="done" stateLabel="Done" time="4:12"><StepperTitle>Your pages are read</StepperTitle></StepperItem>
      <StepperItem state={isConnected ? "working" : "offline"} stateLabel={isConnected ? "Going on" : "No connection, the work goes on"} since={since} locale="en" details={log} detailsLabel="Log">
        <StepperTitle>The copy is built</StepperTitle>
      </StepperItem>
      <StepperItem state="upcoming"><StepperTitle>Both are compared</StepperTitle></StepperItem>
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
  lib: ["use-now"],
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
                options: ["done", "current", "upcoming", "error", "working", "stopped", "offline"],
                required: true,
                description: "Where the step stands.",
              },
              stateLabel: {
                type: "text",
                maxLength: 24,
                description: "Says the state in words. Only current and upcoming do without.",
              },
            },
          },
        },
      },
    ],
  },
  changelog: [
    { version: "0.4.1", notes: "With very large text on a phone, the name of the step has more room." },

    {
      version: "0.4.0",
      notes:
        "For work that takes long: the states working, stopped and offline, a time that counts by itself, and a log that opens in place. In an upright one, a line fills from step to step. Update the theme too, because the ring is there. No change in your code is needed.",
    },
    { version: "0.3.0", notes: "The steps share one bed, and the plate reaches as far as the work has got." },
    { version: "0.2.0", notes: "Numbers roll to their new value, digit by digit." },
    { version: "0.1.0", notes: "First version." },
  ],
})

import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "agent-run",
  title: "Agent Run",
  kind: "component",
  group: "Agent",
  version: "0.3.0",
  tier: "free",
  summary:
    "What an agent does, step by step. People see where it is, pause it, answer it, and change what comes next while it works.",
  keywords: [
    "agent steps",
    "tool calls",
    "plan",
    "task list",
    "progress",
    "chain of thought",
    "workflow",
    "human in the loop",
  ],
  useWhen: [
    "An agent works for more than a few seconds, in steps that people understand.",
    "People should be able to change the plan while it is carried out.",
    "The agent sometimes has to wait for a person.",
  ],
  avoidWhen: [
    { when: "The agent asks one thing and does not show its work.", use: "Decision Card." },
    { when: "Several agents share the work and wait for each other.", use: "Agent Team." },
    { when: "The work is long over and people look back.", use: "Timeline." },
    { when: "A person goes through the steps.", use: "Stepper." },
    { when: "It takes a moment, or has no steps.", use: "Skeleton, or a pending Button." },
  ],
  parts: [
    {
      name: "AgentRun",
      description:
        "Takes the steps and the state from the app and draws them. The plate lies on the step at work, and the light reaches as far as progress says. It keeps no time and moves no step by itself: onPause, onResume, onStop, onOrderChange and onRemove tell the app what the person wants. For work that cannot be held in the middle, give it only onStop.",
    },
  ],
  variants: [
    { prop: "state", value: "working", meaning: "It works. The light runs." },
    {
      prop: "state",
      value: "waiting",
      meaning: "A step waits for a person. Give that step actions, and say in its note why.",
    },
    { prop: "state", value: "paused", meaning: "A person has stopped it. The light stands still." },
    { prop: "state", value: "done", meaning: "Every step is over." },
    {
      prop: "state",
      value: "failed",
      meaning: "It cannot go on. Say why in the note of the step, and offer a way out in its actions.",
    },
    {
      prop: "steps[].state",
      value: "planned",
      meaning: "It has not begun. People can move it and take it out, unless it is fixed.",
    },
    { prop: "steps[].state", value: "working", meaning: "The agent is at it. Several can be at work side by side." },
    { prop: "steps[].state", value: "waiting", meaning: "It needs an answer. Shows actions." },
    { prop: "steps[].state", value: "done", meaning: "It is over. With detail, a click opens what it did." },
    { prop: "steps[].state", value: "skipped", meaning: "A person or the agent left it out." },
    { prop: "steps[].state", value: "failed", meaning: "It went wrong. Shows note and actions." },
  ],
  accessibility: [
    "Each step says its state in words. Give labels.states in the user's language.",
    "A step is moved with the handle: drag it, or press the up and down arrow keys. The new place is read out.",
    "stateLabel is read out when it changes. Put no counter in it. A counter belongs in time or progress.",
    'Name a step after what people get from it, such as "Find overdue invoices", not after the tool it calls.',
    "Check on the server that a step has not begun before you move or remove it.",
  ],
  examples: [
    {
      title: "Reminders for overdue invoices",
      kind: "good",
      code: `import { AgentRun, type AgentRunLabels, type AgentRunState, type AgentStep } from "@/components/ui/agent-run"
import { Button } from "@/components/ui/button"

interface Props {
  state: AgentRunState
  steps: AgentStep[]
  time: string
  waitingFor?: string
  pause: () => void
  resume: () => void
  answer: (step: string, answer: "allow" | "skip") => void
  reorder: (ids: string[]) => void
  remove: (id: string) => void
}
const words = { working: "Working", waiting: "Waiting for you", paused: "Paused", done: "Done", failed: "Stopped by an error" }
const labels: AgentRunLabels = {
  pause: "Pause", resume: "Resume", person: "You",
  move: (title) => \`Move \${title}\`, moveHelp: "Drag it, or press the up and down arrow keys.", moved: (title, position) => \`\${title} is now step \${position}.\`,
  remove: (title) => \`Remove \${title}\`, progress: (done, total) => \`\${done} of \${total}\`,
  states: { planned: "not started", working: "in progress", waiting: "waiting for you", done: "done", skipped: "skipped", failed: "failed" },
}

export function Reminders({ state, steps, time, waitingFor, pause, resume, answer, reorder, remove }: Props) {
  const shown = steps.map((step) => step.id !== waitingFor ? step : {
    ...step,
    note: "This discount is €740. The agent may give up to €500 alone.",
    actions: <><Button size="sm" onClick={() => answer(step.id, "allow")}>Allow once</Button><Button size="sm" variant="ghost" onClick={() => answer(step.id, "skip")}>Skip this step</Button></>,
  })
  return <AgentRun label="Payment reminders" steps={shown} state={state} stateLabel={words[state]} time={time} labels={labels} onPause={pause} onResume={resume} onOrderChange={reorder} onRemove={remove} />
}`,
    },
    {
      title: "An agent that nobody can stop",
      kind: "bad",
      violates: "run-pause",
      code: `import { AgentRun, type AgentRunLabels, type AgentStep } from "@/components/ui/agent-run"

export function Reminders({ steps, labels, resume }: { steps: AgentStep[]; labels: AgentRunLabels; resume: () => void }) {
  return <AgentRun label="Payment reminders" steps={steps} state="working" stateLabel="Working" labels={labels} onResume={resume} />
}`,
    },
  ],
  checks: ["run-pause"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["button", "theme", "rolling-number"],
  lib: ["reorder"],
  screen: {
    parts: [
      {
        name: "AgentRun",
        children: "none",
        events: ["pause", "resume", "stop", "reorder", "remove"],
        props: {
          source: {
            type: "source",
            required: true,
            description: "The run, as the app records it. An agent cannot say itself that a step is done.",
          },
          label: { type: "text", required: true, maxLength: 60, description: "Names the run." },
        },
      },
    ],
  },
  changelog: [
    {
      version: "0.3.0",
      notes:
        "onStop ends work that cannot be held in the middle. onPause and onResume may be left out then. No change in your code is needed.",
    },
    { version: "0.2.0", notes: "Numbers roll to their new value, digit by digit." },
    {
      version: "0.1.1",
      notes:
        "The line with the state begins where the marks of the steps do, and the icon of its button ends where their results do. It no longer runs into a round corner around it. No change in your code is needed.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

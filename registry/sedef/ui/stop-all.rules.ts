import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "stop-all",
  title: "Stop All",
  kind: "component",
  group: "Agent",
  version: "0.1.1",
  tier: "pro",
  summary:
    "Stops all agents. A plate is pulled down over their work like a shutter, and says before what stays half done and what cannot be undone.",
  keywords: [
    "kill switch",
    "emergency stop",
    "halt",
    "pause all",
    "abort",
    "cancel all",
    "shut down",
    "human oversight",
    "slide to confirm",
    "incident",
    "restart",
  ],
  useWhen: [
    "Several agents are at work, and a person must be able to stop all of them at once.",
    "A stop leaves something behind, and people have to know what before they do it.",
  ],
  avoidWhen: [
    { when: "One run of one agent has to pause.", use: "Agent Run." },
    { when: "An agent should no longer do one kind of thing.", use: "Agent Permissions." },
    { when: "The money for the month is what limits them.", use: "Agent Spending." },
    { when: "A single record is deleted.", use: "Two Step Button." },
  ],
  parts: [
    {
      name: "StopAll",
      description:
        "Stops all agents. A plate is pulled down over their work like a shutter, and says before what stays half done and what cannot be undone.",
    },
  ],
  variants: [
    {
      prop: "loss",
      value: "half, final",
      meaning:
        "half stays unfinished. final has already done something that nobody can take back, such as a payment. Leave it out when nothing is lost.",
    },
    {
      prop: "state",
      value: "working, stopping, stopped, silent, ended",
      meaning:
        "Set stopped only when the agent itself has said so. After some seconds without an answer it is silent, and the person can tell it again. ended is for a job that came to its end by itself, such as an undo that is through. It cannot be stopped or started, and is not counted.",
    },
    {
      prop: "text",
      value: "what a stop leaves behind",
      meaning:
        "While a job works, what would be left. When it has stopped, what is left, with the numbers as they are now.",
    },
    {
      prop: "jobs",
      value: "up to 8 in sight",
      meaning:
        "Put first what cannot be undone. With more than eight, those that do not answer come first, those that have ended come last, and the rest is a number. A stop always counts for all of them.",
    },
    {
      prop: "stopped",
      value: "who and when",
      meaning: "Stays until all of them work again. Write it down on the server too.",
    },
  ],
  accessibility: [
    "The plate is a button. A press, with a finger or the keyboard, asks once more, and the focus goes to the answer that changes nothing. So Enter twice stops nothing.",
    "Escape gives up a pull or the question.",
    "On a long page the pull also ends at the end of the window, after at least 200 pixels.",
    "How many stand still is read out when it changes.",
    "Each Start again is described by its job.",
  ],
  examples: [
    {
      title: "Stopping the agents of the accounts",
      kind: "good",
      code: `import { StopAll, type StopAllJob, type StopAllLabels } from "@/components/ui/stop-all"

const labels: StopAllLabels = {
  stop: "Stop all",
  pull: "Pull the plate down to here",
  letGo: (count) => \`Let go to stop all \${count}\`,
  question: (count) => \`Stop all \${count} now?\`,
  yes: "Stop",
  no: "Not now",
  how: "Asks once more before it stops them",
  told: "Told to stop",
  still: "All stopped",
  states: { working: "at work", caught: "will stop", stopping: "stopping", ended: "ended" },
  loss: { half: "Stays half done.", final: "Cannot be undone." },
  silent: "No answer yet.",
  again: "Tell it again",
  start: "Start again",
  startAll: "Start all again",
  others: (count) => \`and \${count} more\`,
  empty: "No agent is at work.",
}

export function StopAgents(props: {
  jobs: StopAllJob[]
  stopped?: string
  stop: (jobs: string[]) => Promise<void>
  start: (jobs: string[]) => Promise<void>
}) {
  const working = props.jobs.filter((one) => one.state === "working").length
  return (
    <StopAll
      title={working ? \`\${working} jobs are running\` : "Nothing is running"}
      jobs={props.jobs}
      stopped={props.stopped}
      onStop={props.stop}
      onStart={props.start}
      labels={labels}
    />
  )
}`,
    },
    {
      title: "Two buttons that both shout",
      kind: "bad",
      violates: "single-primary",
      code: `import { Button } from "@/components/ui/button"

export function Emergency({ stop, pause }: { stop: () => void; pause: () => void }) {
  return (
    <div>
      <Button onClick={stop}>Stop everything</Button>
      <Button onClick={pause}>Pause everything</Button>
    </div>
  )
}`,
    },
  ],
  checks: ["single-primary"],
  dependencies: ["cn"],
  registryDependencies: ["button", "rolling-number", "theme"],
  lib: ["draw", "plate", "pull", "use-once"],
  screen: { unavailable: "Only a person stops the agents, and only the app can reach them." },
  changelog: [
    {
      version: "0.1.1",
      notes:
        "Where there is hardly any room, such as on a phone with much larger text, the plate is taller and its question stands above the two answers.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "progress",
  title: "Progress",
  kind: "component",
  group: "Display",
  version: "0.1.0",
  tier: "free",
  summary:
    "Long work in the words of the work: so many of so many. What could not be done keeps its place at the end of the bar.",
  keywords: [
    "progress bar",
    "loading bar",
    "percent",
    "import progress",
    "upload progress",
    "batch job",
    "background job",
    "long running task",
    "loader",
    "spinner",
  ],
  useWhen: [
    "Work on many records takes longer than a few seconds, such as reading a file or sending letters.",
    "Some of it can fail while the rest goes on, and that should be seen at once.",
  ],
  avoidWhen: [
    { when: "It is over in a moment.", use: "Button with pending." },
    { when: "An agent does several different things one after the other.", use: "Agent Run." },
    { when: "A person goes through the steps.", use: "Stepper." },
    { when: "It shows how much of a limit is used.", use: "Usage." },
    { when: "A page is loading.", use: "Skeleton." },
  ],
  parts: [
    {
      name: "Progress",
      description:
        "The count, the bar and one sentence below it. done holds those that failed as well. The buttons to pause it or to see what failed belong to the app, below it.",
    },
  ],
  variants: [
    { prop: "state", value: "waiting", meaning: "It has not begun. The line says how much there is to do." },
    { prop: "state", value: "running", meaning: "Light passes over what is done." },
    { prop: "state", value: "paused", meaning: "It stands still and is paler. Say in note what happens to the rest." },
    { prop: "state", value: "done", meaning: "It is over. Say in note what came out of it." },
    {
      prop: "total",
      value: "left out",
      meaning: "Nobody knows yet how many there are. It counts, and shows no share.",
    },
  ],
  accessibility: [
    "It is a progress bar that reads out the count in words, not a percentage.",
    "label names the work, not the bar: Reading invoices.",
    "A screen reader does not read every step. Tell the end with a Toast as well when people may be somewhere else.",
    "When something failed, never write only that it is done. Say how many wait for a person.",
    "Nothing moves when the first one fails: its place is kept from the start.",
  ],
  examples: [
    {
      title: "Reading invoices",
      kind: "good",
      code: `import { Button } from "@/components/ui/button"
import { Progress, type ProgressLabels } from "@/components/ui/progress"

const labels: ProgressLabels = {
  count: (done, total) => (total ? \`\${done} of \${total} invoices\` : \`\${done} invoices so far\`),
  waiting: (total) => \`\${total} invoices\`,
  failed: (failed) => \`\${failed} could not be read\`,
}

export function Reading({ done, failed, seconds, pause }: { done: number; failed: number; seconds: number; pause: () => void }) {
  return (
    <div className="flex flex-col items-start gap-6">
      <Progress className="w-full" label="Reading invoices" done={done} total={12400} failed={failed} note={\`About \${seconds} seconds left. You can close this page.\`} locale="en-GB" labels={labels} />
      <Button variant="outline" onClick={pause}>Pause</Button>
    </div>
  )
}`,
    },
    {
      title: "A color of its own",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Progress, type ProgressLabels } from "@/components/ui/progress"

export function Reading({ done, labels }: { done: number; labels: ProgressLabels }) {
  return <Progress className="text-green-600" label="Reading invoices" done={done} total={12400} locale="en-GB" labels={labels} />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "rolling-number"],
  screen: {
    unavailable: "Only the program that does the work knows how far it is. An agent shows its own work with Agent Run.",
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

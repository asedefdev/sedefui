import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "test-set",
  title: "Test Set",
  kind: "component",
  group: "Agent",
  version: "0.1.1",
  tier: "pro",
  summary:
    "Examples with a known answer, run again after every change of the agent. What broke stands first, and what stayed as it was is one line.",
  keywords: [
    "evals",
    "evaluation",
    "regression",
    "golden set",
    "test cases",
    "expected output",
    "prompt testing",
    "quality",
    "benchmark",
    "ground truth",
    "test runs",
  ],
  useWhen: [
    "An agent is changed from time to time, and nobody may notice too late that something broke.",
    "People know the right answer to some real pieces of work, and want to keep them.",
  ],
  avoidWhen: [
    { when: "Two instructions are compared once, and people judge which is better.", use: "Agent Trial." },
    { when: "It has to be found out which model is enough.", use: "Model Choice." },
    { when: "One run of an agent has to be understood.", use: "Agent Trace." },
    { when: "Rows of data are checked before they are taken in.", use: "Row Check." },
  ],
  parts: [
    {
      name: "TestSet",
      description:
        "Examples with a known answer, run again after every change of the agent. What broke stands first, and what stayed as it was is one line.",
    },
  ],
  variants: [
    {
      prop: "value",
      value: "the id of a run",
      meaning: "It is always compared with the run before it. Begin with the newest one.",
    },
    {
      prop: "open",
      value: "the id of an example",
      meaning:
        "With onOpenChange the app keeps which example is open, and can lead there from outside. It is shown also when it is one of those that did not change.",
    },
    {
      prop: "runs[].results",
      value: "isRight and out",
      meaning:
        "The app judges, by comparing words, with a rule or with an agent. While it runs, leave out what is not done, and let the results grow.",
    },
    {
      prop: "runs[].text",
      value: "what was new in the agent",
      meaning: "Say it in one line. Without it nobody knows what broke the answer.",
    },
    {
      prop: "onExpect",
      value: "left out",
      meaning:
        "Nobody can change what is expected. With it, write down who did it, show that in examples[].changed, and judge this run and the later ones again. Older runs keep the judgement of their time.",
    },
    {
      prop: "examples",
      value: "20 to 200",
      meaning:
        "Take real work, and above all what once went wrong. All that changed are shown, and of the others 50 at a time. With many thousands, send only the results that changed and count the rest on the server.",
    },
  ],
  accessibility: [
    "The runs are a choice of one. The arrow keys go from run to run, mirrored from right to left, and a pull over them does the same.",
    "Each example says in words whether it came out as expected in the run that is looked at. The tiles of the other runs are only for the eye. Choose a run to hear it.",
    "Wrong is larger and of full ink, right is small and pale. No color is needed to tell them apart.",
    "An example that is open stays in its place when its answer becomes the expected one.",
    "In a narrow place each title stands over its marks, and as many runs as fit are in sight. Held at the edge, a pull brings in the older or newer ones, and the arrow keys reach all of them.",
  ],
  examples: [
    {
      title: "The answers to suppliers",
      kind: "good",
      code: `import * as React from "react"
import { TestSet, type TestSetExample, type TestSetLabels, type TestSetRun } from "@/components/ui/test-set"

export function SupplierAnswers(props: {
  examples: TestSetExample[]
  runs: TestSetRun[]
  labels: TestSetLabels
  expect: (example: string, expected: string) => Promise<void>
  runAll: () => Promise<void>
}) {
  const [run, setRun] = React.useState(props.runs.at(-1)?.id ?? "")
  return (
    <TestSet
      examples={props.examples}
      runs={props.runs}
      value={run}
      onValueChange={setRun}
      onExpect={props.expect}
      onRun={props.runAll}
      labels={props.labels}
    />
  )
}`,
    },
    {
      title: "Red and green of its own",
      kind: "bad",
      violates: "no-raw-values",
      code: `export function Result({ isRight }: { isRight: boolean }) {
  return <span className={isRight ? "text-[#16a34a]" : "text-[#dc2626]"}>{isRight ? "pass" : "fail"}</span>
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["button", "rolling-number", "theme", "unfold"],
  lib: ["draw", "plate", "pull", "rove", "suggest", "test-runs", "use-once", "use-size", "words"],
  screen: { unavailable: "The results come from real runs of an agent, and an agent must not judge itself." },
  changelog: [
    { version: "0.1.1", notes: "On a phone with much larger text, its buttons stay on the screen." },
    { version: "0.1.0", notes: "First version." },
  ],
})

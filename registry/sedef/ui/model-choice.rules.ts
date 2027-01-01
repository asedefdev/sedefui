import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "model-choice",
  title: "Model Choice",
  kind: "component",
  group: "Agent",
  version: "0.1.1",
  tier: "pro",
  summary:
    "Which model is enough for a piece of work, measured on examples of your own: how many answers were corrected, how long it takes and what a month costs.",
  keywords: [
    "model picker",
    "model selector",
    "model comparison",
    "price",
    "latency",
    "accuracy",
    "tokens",
    "benchmark",
    "evals",
    "cost estimate",
    "small model",
  ],
  useWhen: [
    "Somebody decides which model does a piece of work, and pays for it.",
    "A smaller model may be enough, and nobody has looked.",
  ],
  avoidWhen: [
    { when: "People switch the model in the middle of a conversation.", use: "Prompt Area, with PromptWays." },
    { when: "It has to be found out whether a change broke something.", use: "Test Set." },
    { when: "A limit is set for the money of the month.", use: "Agent Spending." },
    { when: "Plans of a product are compared.", use: "Radio Group, or a table." },
  ],
  parts: [
    {
      name: "ModelChoice",
      description:
        "Which model is enough for a piece of work, measured on examples of your own: how many answers were corrected, how long it takes and what a month costs.",
    },
  ],
  variants: [
    {
      prop: "models[].corrected",
      value: "places of examples",
      meaning:
        "The answers that somebody had to correct, or that differ from what is known to be right. The same example lies in the same place for each model, so the hard ones can be seen.",
    },
    {
      prop: "models[].tried",
      value: "number",
      meaning:
        "While it is measured. Let it grow together with corrected. The month is worked out from what was tried.",
    },
    {
      prop: "models[].cost",
      value: "for one answer",
      meaning: "The average over the examples, with everything the answer needs. Not the price of a thousand tokens.",
    },
    {
      prop: "models[].name",
      value: "the word of the app",
      meaning: "Such as Large or Quick. The names of makers and versions change, and say nothing to most people.",
    },
    {
      prop: "volume",
      value: "answers a month",
      meaning: "Begin with the number of the last month. With onVolumeChange it can be pulled.",
    },
    {
      prop: "examples",
      value: "30 to 100",
      meaning: "Above 100 the tiles become one bar with the share that was corrected.",
    },
  ],
  accessibility: [
    "The models are a choice of one, and the arrow keys go from one to the next. Each says its three numbers with their names.",
    "The tiles are only for the eye. Which examples were corrected is a sentence.",
    "The button never goes away. For the model that works now it says so and cannot be pressed.",
    "Choosing only looks. Nothing changes for the work until the button is pressed.",
  ],
  examples: [
    {
      title: "Reading invoices",
      kind: "good",
      code: `import * as React from "react"
import { ModelChoice, type ModelChoiceLabels, type ModelOption } from "@/components/ui/model-choice"

export function InvoiceModel(props: {
  invoices: string[]
  models: ModelOption[]
  current: string
  lastMonth: number
  labels: ModelChoiceLabels
  use: (model: string) => Promise<void>
}) {
  const [model, setModel] = React.useState(props.current)
  const [volume, setVolume] = React.useState(props.lastMonth)
  return (
    <ModelChoice
      title="Which model is enough to read invoices?"
      text="Measured on invoices of last month."
      examples={props.invoices}
      models={props.models}
      value={model}
      onValueChange={setModel}
      current={props.current}
      volume={volume}
      onVolumeChange={setVolume}
      onUse={props.use}
      labels={props.labels}
    />
  )
}`,
    },
    {
      title: "Three buttons that all want to be pressed",
      kind: "bad",
      violates: "single-primary",
      code: `import { Button } from "@/components/ui/button"

export function Models({ use }: { use: (model: string) => void }) {
  return (
    <div>
      <Button onClick={() => use("large")}>Large, the best</Button>
      <Button onClick={() => use("quick")}>Quick, the cheapest</Button>
    </div>
  )
}`,
    },
  ],
  checks: ["single-primary"],
  dependencies: ["cn"],
  registryDependencies: ["button", "rolling-number", "slider", "theme"],
  lib: ["model-sums", "plate", "rove", "use-once"],
  screen: { unavailable: "The numbers come from real measurements, and a person decides what is paid for." },
  changelog: [
    { version: "0.1.1", notes: "On a phone with much larger text, its buttons stay on the screen." },
    { version: "0.1.0", notes: "First version." },
  ],
})

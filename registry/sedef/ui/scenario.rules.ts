import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "scenario",
  title: "Scenario",
  kind: "component",
  group: "Numbers",
  version: "0.1.1",
  tier: "pro",
  summary:
    "A few assumptions in a sentence are pulled, and the result answers at once. Kept versions stand side by side, and show where they part.",
  keywords: [
    "what if",
    "what-if analysis",
    "scenario planning",
    "assumptions",
    "sensitivity",
    "forecast versions",
    "budget versions",
    "best case worst case",
    "simulation",
    "exchange rate",
  ],
  useWhen: [
    "People ask what would happen to one result if a few things came differently, such as the exchange rate or the price of steel.",
    "Two or three versions of a budget have to be compared before one of them becomes the plan.",
  ],
  avoidWhen: [
    { when: "There is one target and one pace.", use: "Target." },
    { when: "Every month has numbers of its own.", use: "Plan Table." },
    { when: "It only explains how one number became another.", use: "Bridge." },
  ],
  parts: [
    {
      name: "Scenario",
      description:
        "A few assumptions in a sentence are pulled, and the result answers at once. Kept versions stand side by side, and show where they part.",
    },
  ],
  variants: [
    {
      prop: "sentence",
      value: "text with {id}",
      meaning: "The assumptions are numbers in a sentence. Each language can put them in its own order.",
    },
    {
      prop: "outcome",
      value: "function",
      meaning:
        "The app works out the result. It is asked on every step of a pull and once for each changed number, so a slow model needs a quick copy of itself here.",
    },
    {
      prop: "versions",
      value: "one to three",
      meaning: "The plan and up to two others. What is being tried has a place of its own beside them.",
    },
    {
      prop: "onPlanChange",
      value: "function",
      meaning: "Offers to make a kept version the plan. It never happens by looking at one.",
    },
  ],
  accessibility: [
    "Every number in the sentence is a slider with a name. The arrow keys change it by a step, with Shift by ten.",
    "The versions are one choice. The arrow keys go from one to the next, and each says its numbers and its result.",
    "Which assumption weighs most is a sentence. It is the effect of that one alone, since several together can do more or less than their sum.",
    "Take three to five assumptions. More of them belong into a table.",
  ],
  examples: [
    {
      title: "The profit of next year",
      kind: "good",
      code: `import * as React from "react"
import { Scenario, type ScenarioLabels, type ScenarioVersion } from "@/components/ui/scenario"

const euro = new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR", notation: "compact" })
const percent = (value: number) => value + "%"

export function NextYear({ versions, plan, profit, keep, makePlan, labels }: {
  versions: ScenarioVersion[]; plan: string; profit: (assumed: Record<string, number>) => number
  keep: (assumed: Record<string, number>) => Promise<void>; makePlan: (id: string) => Promise<void>; labels: ScenarioLabels
}) {
  const [value, setValue] = React.useState(versions[0]!.values)
  return (
    <Scenario
      label="Operating profit 2027"
      sentence="If we sell {volume} more and steel gets {steel} dearer."
      assumptions={[
        { id: "volume", name: "Sales", min: 0, max: 12, step: 0.5, format: percent },
        { id: "steel", name: "Steel", min: 0, max: 20, step: 0.5, format: percent },
      ]}
      value={value} onValueChange={setValue} outcome={profit} format={(one) => euro.format(one)}
      versions={versions} plan={plan} onKeep={keep} onPlanChange={makePlan} labels={labels}
    />
  )
}`,
    },
    {
      title: "Red by hand for less profit",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Scenario, type ScenarioProps } from "@/components/ui/scenario"

export function NextYear(props: ScenarioProps) {
  return <Scenario {...props} className="bg-red-50" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "blocked", "button", "rolling-number"],
  lib: ["draw", "plate", "pull", "rove", "scenarios", "use-once"],
  screen: { unavailable: "The result is worked out by a function of the app, which cannot be described in a screen." },
  changelog: [
    {
      version: "0.1.1",
      notes: "On a phone with much larger text, its buttons go on in a second line instead of reaching past the edge.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

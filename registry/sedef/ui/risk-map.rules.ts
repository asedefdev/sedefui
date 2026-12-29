import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "risk-map",
  title: "Risk Map",
  kind: "component",
  group: "Trust",
  version: "0.1.0",
  tier: "pro",
  summary:
    "How likely and how bad. The darker the place, the worse, and words say the level. A risk is pulled to another place, says why, and stays pale where it was.",
  keywords: [
    "risk matrix",
    "risk register",
    "likelihood",
    "impact",
    "probability",
    "severity",
    "risk assessment",
    "mitigation",
    "threat",
  ],
  useWhen: [
    "A team looks at what may go wrong, and agrees on what comes first.",
    "Somebody has to see how a risk has moved, and where the measures will bring it.",
  ],
  avoidWhen: [
    { when: "There are hundreds of risks.", use: "Data Table, and this map for the ten that matter most." },
    { when: "Two sides are counted instead of judged.", use: "Heat Table." },
    { when: "Things are put in order of importance.", use: "Ranking." },
  ],
  parts: [
    {
      name: "RiskMap",
      description:
        "How likely and how bad. The darker the place, the worse, and words say the level. A risk is pulled to another place, and says why.",
    },
  ],
  variants: [
    {
      prop: "likelihoods, impacts",
      value: "three to six names",
      meaning: "The map is as large as its names, and does not have to be a square.",
    },
    { prop: "risks", value: "before", meaning: "Where it was. It stays there, pale, and a dotted line leads from it." },
    {
      prop: "risks",
      value: "after",
      meaning: "Where the measures will bring it. Then a switch shows the map as it will be.",
    },
    { prop: "onMove", value: "left out", meaning: "The map can only be read." },
  ],
  accessibility: [
    "Tab reaches the chosen risk, and the arrow keys go through the others.",
    "Space lifts a risk, the arrow keys move it, Space puts it down and Escape brings it back. Each place is read out.",
    "The name of each risk says its place and its level, so nothing depends on how dark a place looks.",
    "Whoever has moved a risk is asked why, and can put it back instead.",
  ],
  examples: [
    {
      title: "Risks of a new plant",
      kind: "good",
      code: `import * as React from "react"
import { type Risk, RiskMap, type RiskMapLabels, type RiskMapProps } from "@/components/ui/risk-map"

const labels: RiskMapLabels = {
  likelihood: "Likelihood", impact: "Impact", views: { now: "Now", after: "After the measures" }, view: "Which picture", before: "Before",
  hint: "Press Space, move it with the arrow keys, and press Space again.", held: (name) => \`\${name} is lifted.\`,
  moved: (name, place) => \`\${name}: \${place}\`, cancelled: (name) => \`\${name} is back in its place.\`,
  reason: "Why did it change?", needsReason: "Say why it changed.", save: "Save the change", putBack: "Put it back",
}
const levels = [{ name: "Low", from: 0 }, { name: "Medium", from: 0.2 }, { name: "High", from: 0.4 }, { name: "Severe", from: 0.64 }]

export function PlantRisks({ risks, onMove }: { risks: Risk[]; onMove: RiskMapProps["onMove"] }) {
  const [value, setValue] = React.useState(risks[0]?.id)
  return (
    <RiskMap
      label="Risks of the new plant" risks={risks} levels={levels}
      likelihoods={["Rare", "Unlikely", "Possible", "Likely", "Almost certain"]} impacts={["Slight", "Minor", "Notable", "Major", "Critical"]}
      value={value} onValueChange={setValue} onMove={onMove} labels={labels}
    />
  )
}`,
    },
    {
      title: "A carpet of green, yellow and red",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { RiskMap, type RiskMapProps } from "@/components/ui/risk-map"

export function PlantRisks(props: RiskMapProps) {
  return <RiskMap {...props} className="[&_[data-cell]]:bg-[#ef4444]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["blocked", "button", "rolling-number", "segmented-control", "textarea", "theme", "unfold"],
  lib: ["carry", "ink", "plate", "pull", "risk", "use-once"],
  screen: {
    unavailable:
      "People judge how likely and how bad something is. An agent may propose a risk, and a person puts it on the map.",
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

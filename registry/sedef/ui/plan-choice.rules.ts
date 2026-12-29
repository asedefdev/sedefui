import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "plan-choice",
  title: "Plan Choice",
  kind: "component",
  group: "Display",
  version: "0.1.0",
  tier: "free",
  summary:
    "The plans of a product side by side. Only what tells them apart is written, a yearly price is what is really paid, and today's use shows which plan is enough.",
  keywords: [
    "pricing table",
    "pricing page",
    "subscription",
    "billing",
    "upgrade",
    "compare plans",
    "monthly yearly",
    "tiers",
    "checkout",
  ],
  useWhen: [
    "Somebody chooses between two to four plans, on a pricing page or in the settings.",
    "Somebody who already uses the product wants to know which plan is enough.",
  ],
  avoidWhen: [
    { when: "The price depends on the quantity.", use: "Price Steps." },
    { when: "Offers of several suppliers are compared.", use: "Offer Compare." },
    { when: "It is about how much of a plan is used.", use: "Usage." },
    { when: "The choices have no prices.", use: "Radio Group." },
  ],
  parts: [
    {
      name: "PlanChoice",
      description:
        "Plans side by side. Only what tells them apart is written, a yearly price is what is really paid, and no plan is praised above the others.",
    },
  ],
  variants: [
    {
      prop: "period",
      value: "year",
      meaning: "The price is what is paid once a year, never a monthly price that nobody pays.",
    },
    {
      prop: "onPeriodChange",
      value: "left out",
      meaning: "People only pay in one way, so there is nothing to choose.",
    },
    {
      prop: "usage",
      value: "{ people: 8 }",
      meaning: "Marks the smallest plan with enough of everything, and says what another one is short of.",
    },
    { prop: "plans", value: "ask without price", meaning: "The price is agreed on. The words stand in its place." },
    { prop: "plans", value: "values: Infinity", meaning: "There is no limit." },
  ],
  accessibility: [
    "The plans are a radio group: Tab reaches it once, and the arrow keys go through them. The price is read with the name.",
    "What they have is a table with the names of the plans above it.",
    "What a plan is short of stands in words beneath, and not only in another color.",
    "On a narrow screen the plans stand below each other, and what the chosen one has stands beneath them.",
  ],
  examples: [
    {
      title: "Two plans, monthly or yearly",
      kind: "good",
      code: `import * as React from "react"
import { Button } from "@/components/ui/button"
import { PlanChoice, type PlanChoiceLabels, type PlanPeriod } from "@/components/ui/plan-choice"

const labels: PlanChoiceLabels = {
  period: "How often you pay", periods: { month: "Monthly", year: "Yearly" }, per: { month: "a month", year: "a year" }, free: "Free",
  inYear: (amount) => \`\${amount} in a year\`, saved: (less) => (less ? \`\${less} less than 12 months\` : ""), unlimited: "No limit", yes: "Yes", no: "No",
  same: "Every plan has", current: "Your plan", fits: "Enough for you", used: (amount) => \`You use \${amount}\`,
  short: (plan, feature, used, limit) => \`\${plan} is too small. \${feature}: you use \${used}, and it has \${limit}.\`,
}

export function Pricing({ onChoose }: { onChoose: (plan: string, period: PlanPeriod) => void }) {
  const [plan, setPlan] = React.useState("team")
  const [period, setPeriod] = React.useState<PlanPeriod>("month")
  return (
    <PlanChoice
      label="Plan" value={plan} onValueChange={setPlan} period={period} onPeriodChange={setPeriod}
      plans={[
        { id: "team", name: "Team", price: { month: 29, year: 290 }, values: { people: 25, export: true } },
        { id: "company", name: "Company", price: { month: 119, year: 1190 }, values: { people: Infinity, export: true } },
      ]}
      features={[{ id: "people", name: "People" }, { id: "export", name: "export of all data" }]}
      terms="Prices are without VAT." action={<Button onClick={() => onChoose(plan, period)}>Go on</Button>}
      currency="EUR" locale="en-GB" labels={labels}
    />
  )
}`,
    },
    {
      title: "One plan shouts",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { PlanChoice, type PlanChoiceProps } from "@/components/ui/plan-choice"

export function Pricing(props: PlanChoiceProps) {
  return <PlanChoice {...props} className="[&_[role=radio]:nth-of-type(2)]:bg-[#7c3aed]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["segmented-control", "theme"],
  lib: ["plans", "plate", "rove"],
  screen: { unavailable: "What a product costs is not for an agent to write. It may name the plan that is enough." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

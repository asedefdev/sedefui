import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "rules",
  title: "Rules",
  kind: "component",
  group: "Process",
  version: "0.1.3",
  tier: "pro",
  summary: "A rule is a sentence. Before it is turned on, it is tried on what really came in.",
  keywords: [
    "automation",
    "rule builder",
    "if then",
    "trigger",
    "condition",
    "workflow rule",
    "routing",
    "auto assign",
    "business rules",
    "simulation",
  ],
  useWhen: [
    "People set up what should happen by itself, such as who gets an invoice above some amount.",
    "A wrong rule would touch a lot of work, and nobody can tell before.",
  ],
  avoidWhen: [
    { when: "Something is done again and again at a time.", use: "Repeat." },
    { when: "A list is only narrowed down.", use: "Filter Bar." },
    { when: "It says what an agent may do.", use: "Agent Permissions." },
    { when: "An agent is tried before it goes to work.", use: "Agent Trial." },
  ],
  parts: [
    {
      name: "Rules",
      description:
        "A rule is a sentence. Before it is turned on, it is tried on what really came in. Write the sentence in children. The app tries it, and gives in caught what it would have caught. differs marks where people did something else, which is what a person should look at first.",
    },
    {
      name: "RuleWord",
      description: "A word in the sentence that can be another one. note stands beside a choice, such as a limit.",
    },
    { name: "RuleNumber", description: "A number in the sentence. It opens a scale. Give stops for the usual ones." },
  ],
  variants: [
    { prop: "on", value: "true", meaning: "It works. It can be turned off at any time." },
    { prop: "loading", value: "true", meaning: "The app tries it again. What was found before stays, paler." },
  ],
  accessibility: [
    "The sentence is read as a sentence. Each word that can be changed is a button with its question as its name.",
    "The days are one stop for Tab, and the arrow keys go through them.",
    "A rule that catches nothing cannot be turned on, and labels.closed says why.",
    "Try a rule for a moment after the last change, not with every step of a scale.",
    "Write down who turned it on, and mark what it has done as done by a rule.",
  ],
  examples: [
    {
      title: "Large invoices without an order",
      kind: "good",
      code: `import * as React from "react"
import { type RuleHit, RuleNumber, Rules, type RulesLabels, RuleWord } from "@/components/ui/rules"

const people = [
  { value: "omar", name: "Omar Haddad", note: "up to €250,000" },
  { value: "deniz", name: "Deniz Kaya", note: "up to €50,000" },
]
const euros = { style: "currency", currency: "EUR", maximumFractionDigits: 0 } as const

export function InvoiceRule({
  tryIt,
  save,
  labels,
}: {
  tryIt: (above: number, who: string) => RuleHit[]
  save: (on: boolean) => void
  labels: RulesLabels
}) {
  const [above, setAbove] = React.useState(25000)
  const [who, setWho] = React.useState("omar")
  const [on, setOn] = React.useState(false)
  return (
    <Rules
      caught={tryIt(above, who)}
      from="2026-11-01"
      to="2026-11-30"
      on={on}
      onOnChange={(next) => {
        setOn(next)
        save(next)
      }}
      locale="en"
      labels={labels}
    >
      When an invoice is above
      <RuleNumber label="Amount" value={above} onValueChange={setAbove} max={100000} step={1000} format={euros} locale="en" />
      give it to
      <RuleWord label="Give it to" value={who} onValueChange={setWho} options={people} />
    </Rules>
  )
}`,
    },
    {
      title: "A field in the sentence without a name",
      kind: "bad",
      violates: "field-label",
      code: `import { Input } from "@/components/ui/input"

export function InvoiceRule({ setAbove }: { setAbove: (above: number) => void }) {
  return <p>When an invoice is above <Input onChange={(event) => setAbove(Number(event.target.value))} /></p>
}`,
    },
  ],
  checks: ["field-label"],
  dependencies: ["cn"],
  registryDependencies: ["button", "dropdown-menu", "number-field", "popover", "rolling-number", "theme"],
  lib: ["choice", "day-range", "rove", "time"],
  screen: { unavailable: "A rule works on its own from then on, so a person sets it up in the app." },
  changelog: [
    { version: "0.1.3", notes: "With very large text on a phone, what happened to a hit stands under its name." },

    { version: "0.1.2", notes: "On a phone with much larger text, its buttons stay on the screen." },
    {
      version: "0.1.1",
      notes:
        "The word that can be another one follows the corner of the theme, has an edge in high contrast, and is easier to reach with a finger.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

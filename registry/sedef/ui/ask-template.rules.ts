import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "ask-template",
  title: "Ask Template",
  kind: "component",
  group: "Agent",
  version: "0.1.1",
  tier: "free",
  summary:
    "A request that comes again and again, as a sentence with blanks. A sentence that somebody wrote can become one.",
  keywords: [
    "prompt template",
    "saved prompt",
    "variables",
    "placeholders",
    "fill in the blanks",
    "mad libs",
    "prompt library",
    "reuse",
    "shortcut",
    "recurring request",
  ],
  useWhen: [
    "People ask an agent for the same thing again and again, and only a few words change.",
    "A request goes wrong when somebody forgets to say something.",
  ],
  avoidWhen: [
    { when: "Every request is different.", use: "Prompt Area." },
    { when: "It runs on its own at a certain time.", use: "Repeat, or Report Schedule." },
    { when: "There are more than about six things to fill in.", use: "A form with Field." },
    { when: "A condition is built from parts.", use: "Conditions." },
  ],
  parts: [
    {
      name: "AskTemplate",
      description:
        "A request that comes again and again, as a sentence with blanks. They are filled in where they stand, and what is missing is said.",
    },
    {
      name: "AskTemplateMaker",
      description:
        "Makes a template out of a sentence that somebody wrote. The words that change are pressed, and sink into a blank.",
    },
  ],
  variants: [
    {
      prop: "sentence",
      value: "words with {id}",
      meaning:
        "The place of a blank is part of the sentence, so another language can put it elsewhere. Braces around anything else stay words.",
    },
    {
      prop: "blanks[].options",
      value: "left out",
      meaning: "The person writes. With options, they choose one of a few. For more than about ten, let them write.",
    },
    { prop: "blanks[].optional", value: "true", meaning: "It may stay empty, and is not named as missing." },
    {
      prop: "value",
      value: "what was asked last time",
      meaning:
        "Begin with it where the same is likely. Leave empty what must be chosen anew each time, such as the month.",
    },
    {
      prop: "onKeep",
      value: "sentence and blanks",
      meaning:
        "A blank is named after the words that stood there. Give it a name for what belongs there, such as supplier. Words side by side are one blank, and a comma parts them.",
    },
  ],
  accessibility: [
    "Each blank is a field or a menu with its own name, in the order of the sentence.",
    "The button is never disabled. Pressed too early, it goes to the first empty blank.",
    "In the maker, the arrow keys go from word to word, mirrored from right to left. Space takes a word, and Shift with an arrow takes several.",
    "A pull across words does the same as pressing each of them. On a phone, a pull up or down still scrolls.",
  ],
  examples: [
    {
      title: "The price check of each month",
      kind: "good",
      code: `import * as React from "react"
import { AskTemplate } from "@/components/ui/ask-template"

const and = new Intl.ListFormat("en", { type: "conjunction" })

export function PriceCheck({ ask, months }: { ask: (text: string) => Promise<void>; months: string[] }) {
  const [value, setValue] = React.useState<Record<string, string>>({ supplier: "Hansa Spedition" })
  return (
    <AskTemplate
      sentence="Compare the prices of {supplier} in {month} with the contract."
      blanks={[
        { id: "supplier", name: "supplier" },
        { id: "month", name: "month", options: months },
      ]}
      value={value}
      onValueChange={setValue}
      onAsk={ask}
      labels={{
        ask: "Ask Ledger",
        missing: (names) => \`Still missing: \${and.format(names)}\`,
        ready: "Nothing is missing",
      }}
    />
  )
}`,
    },
    {
      title: "A field without a name",
      kind: "bad",
      violates: "field-label",
      code: `import { Input } from "@/components/ui/input"

export function PriceCheck() {
  return (
    <p>
      Compare the prices of <Input placeholder="supplier" /> with the contract.
    </p>
  )
}`,
    },
  ],
  checks: ["field-label"],
  dependencies: ["cn"],
  registryDependencies: ["button", "dropdown-menu", "rolling-number", "theme"],
  lib: ["blanks", "pull", "rove", "use-once"],
  screen: { unavailable: "It calls an agent with what a person fills in, and only the app can do that." },
  changelog: [
    { version: "0.1.1", notes: "On a phone with much larger text, its buttons stay on the screen." },
    { version: "0.1.0", notes: "First version." },
  ],
})

import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "certainty",
  title: "Certainty",
  kind: "component",
  group: "Agent",
  version: "0.1.0",
  tier: "free",
  summary:
    "How sure an agent is of something, as a word with a tiny mark. The reason opens when somebody points at it or presses it.",
  keywords: [
    "confidence",
    "confidence score",
    "probability",
    "trust",
    "extraction",
    "uncertainty",
    "ai label",
    "source",
    "why",
    "guess",
  ],
  useWhen: [
    "An agent wrote or read a value, and a person has to know how far they can rely on it.",
    "Some of many values need a look, and most do not.",
  ],
  avoidWhen: [
    { when: "The value is in a field that a person fills in.", use: "Field Origin." },
    { when: "A whole answer rests on several sources.", use: "Sourced Answer." },
    { when: "It says how a job is going.", use: "Badge, or a sentence." },
  ],
  parts: [
    {
      name: "Certainty",
      description:
        "How sure an agent is of something, as a word with a tiny mark. The reason opens when somebody points at it or presses it.",
    },
  ],
  variants: [
    {
      prop: "level",
      value: "read",
      meaning: "It stands in a source. The reason says where, best with the words themselves.",
    },
    {
      prop: "level",
      value: "guessed",
      meaning: "It follows from others that are like it. The reason says from which ones and how many.",
    },
    { prop: "level", value: "unsure", meaning: "A person has to look. The reason says what is in doubt." },
    {
      prop: "level",
      value: "checked",
      meaning: "A person has looked. Agents are tiles and people are round, so the mark becomes round.",
    },
    {
      prop: "children",
      value: "a word, never a number",
      meaning:
        "Say what it rests on: in the document, like the last 14, not sure. Nobody knows what 87% asks of them, and it is rarely true.",
    },
    {
      prop: "action",
      value: "a Button",
      meaning: "What a person can do about it. After it, set the level to checked and say who it was.",
    },
  ],
  accessibility: [
    "The word is the name of the button, and the mark is hidden. Nothing is said by the mark alone.",
    "A press, Enter and a touch open the reason as well. Escape closes it.",
    "In a list, describe it with the value it is about, through aria-describedby.",
    "In a long table, show it only where a person should look. A thousand times the same word is no help.",
  ],
  examples: [
    {
      title: "An account that an agent chose",
      kind: "good",
      code: `import { Button } from "@/components/ui/button"
import { Certainty } from "@/components/ui/certainty"

export function CostAccount({ isChecked, check }: { isChecked: boolean; check: () => void }) {
  return (
    <p className="flex items-baseline gap-3">
      <span id="account">7300 Freight</span>
      {isChecked ? (
        <Certainty level="checked" aria-describedby="account" reason="Lena Vogt looked at it today at 09:12.">
          checked by Lena
        </Certainty>
      ) : (
        <Certainty
          level="guessed"
          aria-describedby="account"
          reason="The paper names no account. The last 14 invoices of this supplier were booked on 7300 Freight."
          action={
            <Button size="sm" variant="outline" onClick={check}>
              It is right
            </Button>
          }
        >
          like the last 14
        </Certainty>
      )}
    </p>
  )
}`,
    },
    {
      title: "A traffic light of its own",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Certainty } from "@/components/ui/certainty"

export function Account() {
  return (
    <Certainty level="read" className="text-[#16a34a]" reason="The model says so.">
      98%
    </Certainty>
  )
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["popover", "theme", "unfold"],
  screen: {
    parts: [
      {
        name: "Certainty",
        props: {
          level: {
            type: "choice",
            options: ["read", "guessed", "unsure"],
            required: true,
            description: "How sure you are. Never say that a person has checked it. Only the app knows that.",
          },
          text: {
            type: "text",
            required: true,
            maxLength: 40,
            description: "What it rests on, in a few words. No number.",
          },
          reason: {
            type: "text",
            required: true,
            maxLength: 240,
            description: "The place in the source, the others that are like it, or what is in doubt.",
          },
        },
        children: "none",
        events: [],
      },
    ],
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

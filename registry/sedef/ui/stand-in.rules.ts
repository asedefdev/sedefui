import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "stand-in",
  title: "Stand-in",
  kind: "component",
  group: "Process",
  version: "0.1.1",
  tier: "pro",
  summary: "Who does what while somebody is away, and until when. On the return the same lines say what was done.",
  keywords: [
    "delegation",
    "out of office",
    "substitute",
    "vacation",
    "holiday",
    "absence",
    "deputy",
    "cover",
    "leave",
    "proxy",
  ],
  useWhen: [
    "Somebody goes away for some days, and their signatures and questions must not wait.",
    "They come back and want to know what was done in their name.",
  ],
  avoidWhen: [
    { when: "One piece of work goes to somebody else for good.", use: "Handoff." },
    { when: "It says what a role may do.", use: "Role Reach." },
    { when: "Only days are chosen.", use: "Date Picker." },
  ],
  parts: [
    {
      name: "StandIn",
      description:
        "Who does what while somebody is away, and until when. On the return the same lines say what was done. The days are pulled at their ends or as a whole. Give each duty the sentence that says what the choice means, such as how far the right of that person goes. action is the Button that hands it over or takes it back.",
    },
  ],
  variants: [
    { prop: "state", value: "before", meaning: "Days and people can be chosen." },
    {
      prop: "state",
      value: "back",
      meaning: "The return. text of each duty says what came of it, and nothing can be changed.",
    },
  ],
  accessibility: [
    "The first day, the last day and all of them together are three sliders. The arrow keys move them.",
    "When a person may do less than the one who is away, say it in the sentence, not only in the menu.",
    "Everything that is done in the name of somebody else has to say so, wherever it is shown.",
    "It ends by itself on the last day. The app sees to that on the server.",
  ],
  examples: [
    {
      title: "Before a holiday",
      kind: "good",
      code: `import * as React from "react"
import { Button } from "@/components/ui/button"
import { StandIn, type StandInLabels, type StandInValue } from "@/components/ui/stand-in"

const labels: StandInLabels = {
  until: (day) => \`Away until \${day}\`,
  since: (day, workDays) => \`from \${day}, \${workDays} working days\`,
  back: "Welcome back",
  did: "What was done in your name",
  ends: (day) => \`It ends by itself on the evening of \${day}.\`,
  first: "First day away",
  last: "Last day away",
  all: "Move all days away",
  nobody: "Nobody",
}
const people = [
  { id: "ines", name: "Inês Duarte" },
  { id: "lena", name: "Lena Vogt" },
]

export function Holiday({ handOver }: { handOver: (value: StandInValue) => void }) {
  const [value, setValue] = React.useState<StandInValue>({ from: "2026-12-30", to: "2027-01-08", who: { sign: "ines" } })
  return (
    <StandIn
      value={value}
      onValueChange={setValue}
      start="2026-12-28"
      people={people}
      duties={[
        {
          id: "sign",
          name: "Signing invoices",
          text: value.who.sign ? "Up to €250,000, as you may" : "Waits until you are back",
          notes: { ines: "up to €1,000,000", lena: "up to €10,000" },
        },
      ]}
      action={<Button onClick={() => handOver(value)}>Hand it over</Button>}
      locale="en"
      labels={labels}
    />
  )
}`,
    },
    {
      title: "Two buttons that both hand it over",
      kind: "bad",
      violates: "single-primary",
      code: `import { Button } from "@/components/ui/button"

export function Holiday({ toInes, toLena }: { toInes: () => void; toLena: () => void }) {
  return (
    <div>
      <Button onClick={toInes}>Give it to Inês</Button>
      <Button onClick={toLena}>Give it to Lena</Button>
    </div>
  )
}`,
    },
  ],
  checks: ["single-primary"],
  dependencies: ["cn"],
  registryDependencies: ["avatar", "dropdown-menu", "rolling-number", "theme"],
  lib: ["choice", "draw", "names", "plate", "pull", "rove", "time", "who", "work-days"],
  screen: { unavailable: "Only the person who goes away gives their rights to somebody else." },
  changelog: [
    {
      version: "0.1.1",
      notes:
        "The word that can be another one follows the corner of the theme, has an edge in high contrast, and is easier to reach with a finger.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

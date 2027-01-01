import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "people-picker",
  title: "People Picker",
  kind: "component",
  group: "Input",
  version: "0.1.1",
  tier: "free",
  summary:
    "Chooses people, teams and agents. People are round, agents are tiles, and who may not do it says so before being chosen.",
  keywords: [
    "assignee",
    "user picker",
    "member select",
    "approver",
    "recipient",
    "team select",
    "contact picker",
    "assign to",
    "mention",
  ],
  useWhen: [
    "Work goes to a person, a team or an agent, such as an approval or a task.",
    "Not everybody may do it, and people should see that before they choose.",
  ],
  avoidWhen: [
    { when: "The choice is among things and not people.", use: "Combobox." },
    { when: "Somebody is not in the app yet.", use: "Invite." },
    { when: "It says who may see or change a record.", use: "Share." },
    { when: "There are three people at most.", use: "Radio Group." },
  ],
  parts: [
    {
      name: "PeoplePicker",
      description:
        "Chooses people, teams and agents. People are round, agents are tiles, and who may not do it says so before being chosen. The app works out blocked and may for each option. Those who are blocked go to the end and stay in the list.",
    },
  ],
  variants: [
    { prop: "max", value: "1", meaning: "One is chosen, and the next one takes the place of the last." },
    { prop: "loading", value: "true", meaning: "The app still reads who there is. labels.loading says so." },
  ],
  accessibility: [
    "The focus stays in the field. The arrow keys go through the list, Enter chooses, and Backspace takes out the last one.",
    "Never leave out who cannot be chosen. Say why with blocked. Otherwise people ask where that person is.",
    "Pressing somebody who is blocked calls onBlocked. With canAsk, the row offers to ask for the right.",
    "Give all options at once. Only the rows that are seen are drawn, so a hundred thousand are fine.",
    "Check the right again on the server.",
  ],
  examples: [
    {
      title: "Who approves a request",
      kind: "good",
      code: `import * as React from "react"
import { PeoplePicker, type Pickable } from "@/components/ui/people-picker"

const labels = {
  placeholder: "A person, a team or an agent",
  another: "Somebody else",
  chosen: "chosen",
  ask: "Ask for the right",
  remove: (name: string) => \`Remove \${name}\`,
  able: (able: string, all: string) => \`\${able} of \${all} can sign this\`,
  none: "Nobody by that name works here",
}
const options: Pickable[] = [
  { id: "omar", name: "Omar Haddad", kind: "person", note: "Finance director", may: "up to €250,000" },
  { id: "lena", name: "Lena Vogt", kind: "person", note: "Team lead", blocked: "signs up to €10,000 only", canAsk: true },
  { id: "ledger", name: "Ledger", kind: "agent", note: "Checks invoices", tone: "lagoon", blocked: "an agent cannot sign" },
]

export function Approver({ askFor }: { askFor: (id: string) => void }) {
  const [value, setValue] = React.useState<string[]>([])
  return (
    <PeoplePicker
      label="Who should approve it?"
      purpose="for €84,000"
      locale="en"
      labels={labels}
      options={options}
      value={value}
      onValueChange={setValue}
      onBlocked={(one) => one.canAsk && askFor(one.id)}
    />
  )
}`,
    },
    {
      title: "A search field in its place that nothing names",
      kind: "bad",
      violates: "field-label",
      code: `import { Input } from "@/components/ui/input"

export function Approver({ find }: { find: (name: string) => void }) {
  return <Input placeholder="Search a person" onChange={(event) => find(event.target.value)} />
}`,
    },
  ],
  checks: ["field-label"],
  dependencies: ["cn"],
  registryDependencies: ["avatar", "rolling-number", "theme"],
  lib: ["mark", "names", "plate"],
  screen: { unavailable: "Who may do what comes from the app, and a person chooses who gets the work." },
  changelog: [
    {
      version: "0.1.1",
      notes:
        "With very large text on a phone, how far somebody may sign stands under the name. Before, only the first letter of the name was left.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

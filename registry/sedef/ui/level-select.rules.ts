import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "level-select",
  title: "Level Select",
  kind: "component",
  group: "Input",
  version: "0.1.0",
  tier: "free",
  summary:
    "Chooses something that lies several levels deep, such as an account. The way to it is always seen, and a search finds it in any level.",
  keywords: [
    "cascader",
    "cascading select",
    "tree select",
    "hierarchical select",
    "nested select",
    "chart of accounts",
    "category picker",
    "drill down",
    "multi-level",
    "organization unit",
  ],
  useWhen: [
    "The choices lie in one another, such as accounts, categories, sites or departments.",
    "The same name stands in several places, so that only the way to it says which one is meant.",
  ],
  avoidWhen: [
    { when: "All choices are on one level.", use: "Select, or Combobox when there are many." },
    { when: "The amounts of the levels are compared.", use: "Tree List." },
    { when: "Somebody or a team is chosen.", use: "People Picker." },
  ],
  parts: [
    {
      name: "LevelSelect",
      description:
        "Chooses something that lies several levels deep. It goes level by level, the way is always seen, and a search finds all of them with their way.",
    },
  ],
  variants: [
    {
      prop: "options",
      value: '[{ id: "102", name: "Banks", parent: "10", note: "102" }]',
      meaning:
        "One flat list in any order, as it comes from a table. A hundred thousand are fine, because only the rows in view are drawn.",
    },
    {
      prop: "labels.whole",
      value: "(name) => `All of ${name}`",
      meaning:
        "A level itself can be chosen, in the first row of what is in it. Without it, only the lowest can, and labels.lowest says so.",
    },
    {
      prop: "options[].blocked",
      value: '"closed in March"',
      meaning: "It stays in its place and says why it cannot be chosen.",
    },
  ],
  accessibility: [
    "label names the field. What it holds is read out with it, and then the way.",
    "The arrow keys go up, down, into a level and back. Whoever goes back finds the row they came from.",
    "Backspace in an empty search goes back too, and Escape empties the search before it closes the list.",
  ],
  examples: [
    {
      title: "The account of an invoice",
      kind: "good",
      code: `import * as React from "react"
import { type LevelOption, LevelSelect } from "@/components/ui/level-select"

const labels = {
  placeholder: "Choose an account",
  top: "All accounts",
  search: "Name or number",
  inside: (many: string) => many,
  found: (many: string) => \`\${many} found in all levels\`,
  none: "No account has this name or number",
  lowest: "Only an account at the lowest level can be booked on",
}

export function Account({ accounts }: { accounts: LevelOption[] }) {
  const [account, setAccount] = React.useState<string | null>(null)
  return (
    <LevelSelect
      label="Account for the invoice"
      options={accounts}
      value={account}
      onValueChange={setAccount}
      locale="en"
      labels={labels}
    />
  )
}`,
    },
    {
      title: "A list of its own for each level",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { LevelSelect, type LevelSelectProps } from "@/components/ui/level-select"

export function Account({ groups, ...props }: LevelSelectProps & { groups: string[] }) {
  return (
    <>
      <select>{groups.map((group) => <option key={group}>{group}</option>)}</select>
      <LevelSelect {...props} />
    </>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["field", "popover", "theme"],
  lib: ["draw", "levels", "mark", "names", "use-field-value"],
  screen: { unavailable: "Its levels come from the data of the app, and its labels are functions." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

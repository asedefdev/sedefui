import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "org-chart",
  title: "Org Chart",
  kind: "component",
  group: "Display",
  version: "0.1.0",
  tier: "pro",
  summary:
    "Who reports to whom, people and agents in one tree. Of thousands only one branch is open. Somebody is pulled under another one, and what changes is said first.",
  keywords: [
    "organization chart",
    "organigram",
    "hierarchy",
    "reporting line",
    "team structure",
    "manager",
    "direct reports",
    "miller columns",
    "staff",
  ],
  useWhen: [
    "People look up who somebody reports to, and who reports to them.",
    "Somebody plans how teams change, and wants to see who goes along.",
  ],
  avoidWhen: [
    { when: "It is a tree of folders or accounts.", use: "Tree List." },
    { when: "Somebody only has to pick people.", use: "People Picker." },
    { when: "It is about who may do what.", use: "Role Reach." },
    { when: "Companies own each other in both directions.", use: "Links Map." },
  ],
  parts: [
    {
      name: "OrgChart",
      description:
        "Who reports to whom. Each column shows who is under the person chosen in the one before, so of thousands only one branch is open. Somebody is pulled under another one, and what changes is said first.",
    },
  ],
  variants: [
    {
      prop: "people",
      value: "agent: a tone",
      meaning: "An agent. It stands under whoever answers for it, and is counted like the others.",
    },
    { prop: "onMove", value: "left out", meaning: "The chart can only be read." },
    { prop: "rows", value: "7.5", meaning: "How many are seen in a column. The half one shows that it goes on." },
  ],
  accessibility: [
    "Where not all columns have room, the first ones show only faces. Their names are still read.",
    "It is a tree. Up and down go through a column, right goes to those below, and left goes to the manager.",
    "Space lifts the chosen person. The arrows then go to whom they come under, Space puts them there, and Escape leaves it.",
    "On a touch screen, and for everybody who does not pull, there is a button to move the chosen person.",
    "What changes is a sentence that is read out: who goes, how many go along, and from whom to whom.",
    "On a narrow screen the columns stand below each other. Of those above, only the way down is left.",
  ],
  examples: [
    {
      title: "An organization that can be changed",
      kind: "good",
      code: `import * as React from "react"
import { OrgChart, type OrgChartLabels, type OrgPerson } from "@/components/ui/org-chart"

const labels: OrgChartLabels = {
  search: "Find a name or a role", nobody: "Nobody has this name or role", under: (manager) => \`Under \${manager}\`,
  about: (person, { manager, direct, all }) => \`\${person.name} reports to \${manager?.name ?? "nobody"}. \${direct} directly below, \${all} in all.\`,
  move: "Move", choose: (person, along) => \`\${person.name} and \${along} more: choose whom they go under.\`,
  change: ({ person, from, to, along }) => \`\${person.name} and \${along} more go from \${from?.name} to \${to.name}.\`,
  impossible: (person, to) => \`\${to.name} is below \${person.name}, so this cannot be.\`, confirm: "Move there", cancel: "Leave it",
  hint: "Press Space, go to somebody else with the arrow keys, and press Space again.",
}

export function Company({ people, onMove }: { people: OrgPerson[]; onMove: (id: string, under: string) => Promise<void> }) {
  const [value, setValue] = React.useState(people[0]?.id)
  return <OrgChart label="Who reports to whom" people={people} value={value} onValueChange={setValue} onMove={onMove} locale="en-GB" labels={labels} />
}`,
    },
    {
      title: "Boxes in colors",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { OrgChart, type OrgChartProps } from "@/components/ui/org-chart"

export function Company(props: OrgChartProps) {
  return <OrgChart {...props} className="[&_[role=treeitem]]:bg-[#dbeafe]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["avatar", "button", "input", "rolling-number", "theme"],
  lib: ["carry", "names", "org", "plate", "pull", "use-once"],
  screen: {
    unavailable: "It needs everybody in the organization. An agent may propose a move, and a person makes it here.",
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

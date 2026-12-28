import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "role-reach",
  title: "Role Reach",
  kind: "component",
  group: "Agent",
  version: "0.1.0",
  tier: "pro",
  summary:
    "How far each role reaches, for people and agents alike. A bar is pulled as far as the right goes, all bars together are the shape of the role, and a sentence says what a change means before it is saved.",
  keywords: [
    "role permissions",
    "permission matrix",
    "rbac",
    "role editor",
    "access levels",
    "user roles",
    "authorization",
    "privileges",
    "team settings",
  ],
  useWhen: [
    "An administrator decides what everybody with a role may do, area by area.",
    "The rights in an area build on each other: whoever changes something can also see it.",
  ],
  avoidWhen: [
    { when: "It is about one page, record or file.", use: "Share." },
    { when: "It is about what an agent may do alone, up to which amount and until when.", use: "Agent Permissions." },
    { when: "The rights do not build on each other.", use: "A Switch for each right, in a Field." },
    { when: "There are more than about ten areas.", use: "Tabs, with a Role Reach for each part of the app." },
  ],
  parts: [
    {
      name: "RoleReach",
      description:
        "The roles with their shapes, a bar for each area, and the sentence with the buttons. It keeps nothing itself: value is what stands there, saved is what holds, and the difference is what the sentence says.",
    },
  ],
  variants: [
    {
      prop: "steps",
      value: "3 to 5 words",
      meaning:
        "What one may do, from little to much, such as Sees, Prepares, Changes, Approves. Each step includes those before it.",
    },
    {
      prop: "roles[].kind",
      value: "agent",
      meaning:
        "An agent has the role. Give it a max before the step that decides, so that a person keeps the last word.",
    },
    {
      prop: "areas[].max, roles[].max",
      value: "1 to the number of steps",
      meaning:
        "The bed ends there. Nobody can pull a right that does not exist, and nobody has to read why it is disabled.",
    },
    {
      prop: "exceptions",
      value: "people with more than their role",
      meaning:
        "They stand at the end of the bed. A click says who, why and until when. Always give an exception an end.",
    },
  ],
  accessibility: [
    "The roles are tabs: the arrow keys move between them. Every bar is a slider: the arrow keys, Home and End do what a pull does.",
    "labels.changed is read out after each step. Write a whole sentence with the people in it, not a list of settings.",
    "Nothing holds before it is saved, and a dot marks where the bar was. A role with changes says so in its name.",
    "The server checks every right. What is shown here protects nothing.",
    "An agent never changes a role, least of all its own.",
  ],
  examples: [
    {
      title: "A team and its price agent",
      kind: "good",
      code: `import * as React from "react"
import { RoleReach, type ReachArea, type Reaches, type ReachRole, type RoleReachLabels } from "@/components/ui/role-reach"

const roles: ReachRole[] = [
  { id: "sales", title: "Sales", note: "5 people" },
  { id: "agent", title: "Price agent", note: "Agent", kind: "agent", max: 3 },
]
const areas: ReachArea[] = [{ id: "orders", title: "orders" }, { id: "prices", title: "prices" }, { id: "reports", title: "reports", max: 2 }]
const steps = ["sees", "prepares", "changes", "approves"]
const labels: RoleReachLabels = {
  roles: "Roles", none: "does not see it", quiet: (role) => (role.kind === "agent" ? "An agent cannot approve. That stays with a person." : "Pull a bar to change how far this role reaches."),
  changed: (role, changes) => \`\${role.title} now \${changes.map(({ area, to }) => (to === 0 ? \`no longer sees \${area.title}\` : \`\${steps[to - 1]} \${area.title}\`)).join(" and ")}.\`,
  before: (step) => \`before: \${step}\`, unsaved: "not saved", saved: "Saved. It holds from now on.", save: "Save", undo: "Undo",
}

export function TeamRoles({ now, save }: { now: Reaches; save: (role: string, reach: Reaches[string]) => void }) {
  const [value, setValue] = React.useState(now)
  return <RoleReach roles={roles} areas={areas} steps={steps} value={value} saved={now} onValueChange={setValue} onSave={(role) => save(role, value[role]!)} labels={labels} />
}`,
    },
    {
      title: "Sizes and colors of its own",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { RoleReach, type Reaches, type RoleReachLabels } from "@/components/ui/role-reach"

export function TeamRoles({ now, labels }: { now: Reaches; labels: RoleReachLabels }) {
  return <RoleReach className="bg-blue-50 text-[13px]" roles={[]} areas={[]} steps={["Yes"]} value={now} saved={now} onValueChange={() => {}} onSave={() => {}} labels={labels} />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["theme", "avatar", "button", "popover"],
  lib: ["pull"],
  screen: {
    unavailable: "An agent must not show or change what a role may do, least of all its own. The app places it.",
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

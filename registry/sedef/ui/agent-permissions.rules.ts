import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "agent-permissions",
  title: "Agent Permissions",
  kind: "component",
  group: "Agent",
  version: "0.2.0",
  tier: "pro",
  summary:
    "What an agent may do alone, up to which amount and until when. The limit is pulled over what it has done before, so people see what it means.",
  keywords: ["autonomy", "guardrails", "limits", "budget", "tool permissions", "trust", "approval policy", "scopes"],
  useWhen: [
    "People decide what an agent may do without asking.",
    "An action has an amount, such as money, records or messages, and only the large ones need a person.",
  ],
  avoidWhen: [
    { when: "The agent asks for one action now.", use: "Decision Card." },
    { when: "People turn a feature on or off.", use: "Switch in a Field." },
    { when: "It is about one page or record, which people share, too.", use: "Share." },
    { when: "One limit holds for what all agents spend in a month.", use: "Agent Spending." },
    { when: "It is about the rights of a whole role, of people or of agents.", use: "Role Reach." },
  ],
  parts: [
    {
      name: "AgentPermissions",
      description:
        "The list. levels names the three levels in the user's language. One permission is open at a time. Pass value and onValueChange to open the one a run waits for.",
    },
    {
      name: "Permission",
      description:
        "One thing the agent may do. summary says what holds now, also while it is closed. Leave out levels that make no sense with without.",
    },
    {
      name: "PermissionLimit",
      description:
        "The limit, over past amounts. Give past in the same unit, and summary says how many it would have done alone. waiting shows the amount a run waits for. Save in onValueCommitted.",
    },
    { name: "PermissionUntil", description: "How long it may do it alone. After that it asks again." },
    { name: "PermissionUse", description: "Says in words what the agent used it for, or that it never has." },
  ],
  variants: [
    { prop: "level", value: "never", meaning: "The agent cannot do it, and does not ask." },
    { prop: "level", value: "ask", meaning: "It asks a person each time, for example with a Decision Card." },
    { prop: "level", value: "alone", meaning: "It does it alone, up to the limit and until the end." },
  ],
  accessibility: [
    "The limit is a slider: the arrow keys change it by one step, and format says the value in words.",
    "What the past amounts mean is also a sentence, so nobody has to see the dots.",
    "Enforce every level, limit and end on the server. An agent must not be able to change its own.",
    "Start with ask. Offer alone when there is a past to judge it by.",
  ],
  examples: [
    {
      title: "Discounts up to an amount",
      kind: "good",
      code: `import { AgentPermissions, Permission, type PermissionLevel, PermissionLimit, PermissionUntil, PermissionUse } from "@/components/ui/agent-permissions"

interface Rule { level: PermissionLevel; limit: number; until: string }
interface Props { discount: Rule; past: number[]; waiting?: number; mail: PermissionLevel; saveDiscount: (rule: Rule) => void; saveMail: (level: PermissionLevel) => void }
const euro = new Intl.NumberFormat("en", { style: "currency", currency: "EUR", maximumFractionDigits: 0 })
const levels = { never: "Never", ask: "Asks", alone: "Alone" }

export function WhatItMayDo({ discount, past, waiting, mail, saveDiscount, saveMail }: Props) {
  return (
    <AgentPermissions levels={levels} defaultValue="discount">
      <Permission value="discount" title="Give a discount" level={discount.level} onLevelChange={(level) => saveDiscount({ ...discount, level })} summary={discount.level === "alone" ? \`Up to \${euro.format(discount.limit)}\` : levels[discount.level]}>
        <PermissionLimit
          label="At most" value={discount.limit} max={1000} step={10} format={(value) => euro.format(value)} past={past} waiting={waiting}
          onValueCommitted={(limit) => saveDiscount({ ...discount, limit })}
          summary={(alone, asked) => <>In the last 30 days it would have given <strong>{alone} alone</strong> and asked for <strong>{asked}</strong>.</>}
        />
        <PermissionUntil label="Until" value={discount.until} onValueChange={(until) => saveDiscount({ ...discount, until })} options={[{ value: "today", label: "Today" }, { value: "friday", label: "Friday" }, { value: "always", label: "Always" }]} />
      </Permission>
      <Permission value="mail" title="Send reminders" level={mail} onLevelChange={saveMail} summary={levels[mail]}>
        <PermissionUse>38 sent this month. The last one went to Pearl Bakery today at 14:20.</PermissionUse>
      </Permission>
    </AgentPermissions>
  )
}`,
    },
    {
      title: "A permission without its past",
      kind: "bad",
      violates: "permission-use",
      code: `import { AgentPermissions, Permission, type PermissionLevel, PermissionUntil } from "@/components/ui/agent-permissions"

export function WhatItMayDo({ level, save, until, setUntil }: { level: PermissionLevel; save: (level: PermissionLevel) => void; until: string; setUntil: (until: string) => void }) {
  return (
    <AgentPermissions levels={{ never: "Never", ask: "Asks", alone: "Alone" }}>
      <Permission value="mail" title="Send reminders" summary="Alone" level={level} onLevelChange={save}>
        <PermissionUntil label="Until" value={until} onValueChange={setUntil} options={[{ value: "today", label: "Today" }, { value: "always", label: "Always" }]} />
      </Permission>
    </AgentPermissions>
  )
}`,
    },
  ],
  checks: ["permission-use"],
  dependencies: ["@base-ui/react", "cn"],
  registryDependencies: ["segmented-control", "theme", "rolling-number"],
  screen: { unavailable: "An agent must not show or change what it may do itself. The app places it." },
  changelog: [
    { version: "0.2.0", notes: "Numbers roll to their new value, digit by digit." },
    { version: "0.1.0", notes: "First version." },
  ],
})

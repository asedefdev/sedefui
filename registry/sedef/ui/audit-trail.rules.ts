import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "audit-trail",
  title: "Audit Trail",
  kind: "component",
  group: "Trust",
  version: "0.1.1",
  tier: "pro",
  summary:
    "What happened, by whom, why, and which agent carried it out. The plate lies over the days that are looked at, and what is let through is exactly what is handed over.",
  keywords: [
    "audit log",
    "activity log",
    "event log",
    "change log",
    "compliance",
    "who did what",
    "access log",
    "export records",
    "auditor",
    "agent actions",
  ],
  useWhen: [
    "An auditor, or somebody who looks into a mistake, asks who did what, when and why.",
    "People and agents work on the same records, and it must be clear whose hand it was.",
  ],
  avoidWhen: [
    { when: "It is the story of one record, read from top to bottom.", use: "Timeline." },
    { when: "Somebody asks how a record stood on a certain day.", use: "As Of." },
    { when: "It is what an agent is doing right now.", use: "Agent Run." },
    { when: "The lines are messages of a server for its developers.", use: "Data Table." },
  ],
  parts: [
    {
      name: "AuditTrail",
      description:
        "The filters, the days as bars, the list, and everything about the chosen entry. It filters by itself and tells the app only the view. trailOf gives the same entries for a view, so that a server can hand over what was shown.",
    },
  ],
  variants: [
    {
      prop: "value.by",
      value: "agents",
      meaning: "Only what an agent carried out. Each entry still names the person it was done for.",
    },
    {
      prop: "value.days",
      value: "the first and the last day",
      meaning: "Where the plate lies. Take it by the middle or by an end.",
    },
    {
      prop: "onHandOver",
      value: "a promise",
      meaning:
        "The button waits for it. A sentence that comes back stands beside the button until something else is let through. When it is rejected, the person can try again: say why in a toast.",
    },
    { prop: "pending", value: "true", meaning: "The entries are on their way. The filters keep their places." },
    {
      prop: "entries",
      value: "up to some 100,000",
      meaning:
        "The list draws more rows as the end comes near, and over long times one bar stands for several days. For more, give a shorter time with from and to and load another one when asked.",
    },
  ],
  accessibility: [
    "The plate has three handles, one for its middle and one for each end. The arrow keys move them by a day, Page Up and Page Down by a week.",
    "The list is one stop for Tab, and the arrow keys go from entry to entry. Each day is a group with its name, and each entry says which one of how many it is.",
    "Agents and people are told apart in words, not only by the shape of the face.",
    "How many entries are let through is read out after every change.",
  ],
  examples: [
    {
      title: "The trail of a finance team",
      kind: "good",
      code: `import * as React from "react"
import { AuditTrail, type AuditTrailLabels, type TrailEntry, type TrailView } from "@/components/ui/audit-trail"

const kinds = [{ value: "changed", name: "Changed" }, { value: "opened", name: "Opened" }, { value: "approved", name: "Approved" }]
const labels: AuditTrailLabels = {
  by: "Done by", everyone: "Everyone", people: "By hand", agents: "By agents", filters: "Filters", clear: "Clear all filters",
  what: "What", anything: "Anything", clearWhat: "Clear what", who: "Who", anybody: "Anybody", clearWho: "Clear who", find: "Find a person",
  days: { move: "Move the days that are shown", first: "First day", last: "Last day" }, list: "What happened", empty: "Nothing like that happened",
  unchanged: "Nothing was changed", why: "Why", through: "Through", byHand: "Their own hand", when: "When", where: "Where", seal: "Seal",
  note: (count) => \`\${count} records, none changed since they were written.\`, handOver: (count) => \`Hand over \${count} records\`, handedOver: "Handed over",
}

export function Trail({ entries, today, pack }: { entries: TrailEntry[]; today: string; pack: (view: TrailView) => Promise<string> }) {
  const [view, setView] = React.useState<TrailView>({ days: ["2026-12-01", today], by: "all" })
  return (
    <AuditTrail
      label="Audit trail" entries={entries} kinds={kinds} from="2026-10-01" to={today} value={view} onValueChange={setView}
      onHandOver={(_, view) => pack(view)} locale="en-GB" labels={labels}
    />
  )
}`,
    },
    {
      title: "Colors for each kind",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { AuditTrail, type AuditTrailProps } from "@/components/ui/audit-trail"

export function Trail(props: AuditTrailProps) {
  return <AuditTrail {...props} className="[&_[role=option]]:bg-[#fef3c7]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "avatar", "button", "filter-bar", "input", "rolling-number", "segmented-control"],
  lib: ["names", "plate", "pull", "time", "use-once", "use-size", "who"],
  screen: {
    unavailable:
      "What happened comes from the records of the app. An agent must not choose what an auditor sees, least of all about itself.",
  },
  changelog: [
    { version: "0.1.1", notes: "On a phone with much larger text, its buttons stay on the screen." },
    { version: "0.1.0", notes: "First version." },
  ],
})

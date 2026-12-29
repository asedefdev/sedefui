import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "service-health",
  title: "Service Health",
  kind: "component",
  group: "Data",
  version: "0.1.0",
  tier: "free",
  summary:
    "Whether the systems work. A day on which all went well is only a dot, so what is dark is what went wrong, and the plate says what it was.",
  keywords: [
    "status page",
    "uptime",
    "downtime",
    "outage",
    "incident history",
    "availability",
    "sla",
    "monitoring",
    "system status",
    "heartbeat",
  ],
  useWhen: [
    "People ask whether a system works, and whether it is only them.",
    "Somebody has to see which systems had trouble on the same day.",
    "An agreement promises a share of time, and it has to be shown what was kept.",
  ],
  avoidWhen: [
    { when: "Data stops or gets stuck between two systems.", use: "Connections." },
    { when: "A limit has to be found at which somebody is called.", use: "Alarm Line." },
    { when: "One number is followed over time.", use: "Trend." },
    { when: "Everybody has to know of one outage now.", use: "Notice." },
  ],
  parts: [
    {
      name: "ServiceHealth",
      description:
        "Whether the systems work. A day on which all went well is only a dot, so what is dark is what went wrong, and the plate says what it was.",
    },
  ],
  variants: [
    {
      prop: "events[].is",
      value: '"out"',
      meaning: "Nothing worked. It is dark, and it counts against the share of time.",
    },
    {
      prop: "events[].is",
      value: '"slow"',
      meaning: "It worked badly. It is pale, and does not count against the share.",
    },
    { prop: "events[].to", value: "left out", meaning: "It is still going on, and lasts until now." },
    {
      prop: "services[].isTrouble",
      value: "true",
      meaning: "The sentence of today turns amber, because it says that something is wrong.",
    },
    { prop: "services[].since", value: '"2026-11-16"', meaning: "It was not watched before. Those days stay empty." },
    { prop: "days", value: "90", meaning: "How many days lie on the bed. 30 to 90 can be read on a phone as well." },
  ],
  accessibility: [
    "The plate is a slider. The arrow keys go from day to day, Page Up and Page Down to the next day with trouble, and Home and End to the edges. It says what happened on the day.",
    "On a phone a day is narrower than a finger. A press beside a day with trouble takes that day, and two buttons go from one trouble to the next.",
    "No green light stands for a system that works. The sentence of today says it.",
    "Say in why what people noticed, not the name of a server.",
  ],
  examples: [
    {
      title: "The systems of a finance team",
      kind: "good",
      code: `import * as React from "react"
import { type HealthService, ServiceHealth, type ServiceHealthLabels } from "@/components/ui/service-health"

const labels: ServiceHealthLabels = {
  day: "Day",
  marks: "A mark is a day with trouble. Dark was out, pale was slow.",
  worked: (days) => \`Time without an outage in \${days} days\`,
  out: (length) => \`\${length} out\`,
  slow: (length) => \`\${length} slow\`,
  since: (time) => \`since \${time}\`,
  quiet: "Everything worked on this day.",
  before: "Trouble before",
  after: "Trouble after",
}

export function Systems({ state, services, now }: { state: string; services: HealthService[]; now: string }) {
  const [day, setDay] = React.useState(now.slice(0, 10))
  return (
    <ServiceHealth
      label="Systems" state={state} services={services} now={now}
      value={day} onValueChange={setDay} locale="en-GB" labels={labels}
    />
  )
}`,
    },
    {
      title: "Green for what works",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { ServiceHealth, type ServiceHealthProps } from "@/components/ui/service-health"

export function Systems(props: ServiceHealthProps) {
  return <ServiceHealth {...props} className="bg-[#16a34a]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["button", "rolling-number", "theme"],
  lib: ["draw", "health", "pull", "rove", "time"],
  screen: { unavailable: "It shows live systems. An agent says in its answer what does not work, and links there." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

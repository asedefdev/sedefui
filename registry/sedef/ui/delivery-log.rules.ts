import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "delivery-log",
  title: "Delivery Log",
  kind: "component",
  group: "Build",
  version: "0.1.1",
  tier: "pro",
  summary:
    "What was sent to other systems, and whether they have it. Each row shows how often it was tried, and what is stuck for the same reason is sent again together.",
  keywords: [
    "webhook",
    "webhook deliveries",
    "retry",
    "failed requests",
    "outbox",
    "message queue",
    "dead letter",
    "event delivery",
    "resend",
    "integration log",
  ],
  useWhen: [
    "The app tells other systems what happened, and somebody asks whether they know it.",
    "Many deliveries failed for the same reason, and have to go out again once it is gone.",
  ],
  avoidWhen: [
    { when: "Data comes in from other systems, and it matters which of them are late.", use: "Connections." },
    { when: "Lines of a system are read as they come.", use: "Log Stream." },
    { when: "It has to be proved who did what.", use: "Audit Trail." },
    { when: "Reports go out to people on certain days.", use: "Report Schedule." },
  ],
  parts: [
    {
      name: "DeliveryLog",
      description:
        "What was sent to other systems, and whether they have it. Each row shows how often it was tried, and what is stuck for the same reason is sent again together.",
    },
  ],
  variants: [
    {
      prop: "value",
      value: '["n41"]',
      meaning:
        "The rows that are open, in their own place in the list. Pressing another one closes none of them, so nothing moves away under the pointer. Begin with the one that waits for a person, if there is one.",
    },
    {
      prop: "deliveries[].state",
      value: '"waiting"',
      meaning:
        "It is tried again by itself, and next says when. With stopped somebody has to send it, and with sending it is on its way.",
    },
    {
      prop: "deliveries[].tries",
      value: "each with its answer",
      meaning:
        "The answer of the last try is the reason. The same thing has to have the same words, so translate what the other system says into plain ones.",
    },
    {
      prop: "deliveries[].mayRepeat",
      value: "true",
      meaning: "They may have it already. How many there are is said before anything is sent again.",
    },
  ],
  accessibility: [
    "The reasons are one stop for Tab, and the arrow keys choose one. The rows are the next stop, with the arrow keys, Page Up, Page Down, Home and End. Enter opens a row in its place and closes it again, and Escape closes all.",
    "The marks of the tries are for the eye. The words at the end of the row say which try it is, and the row opens to all of them.",
    "What goes out, to whom, and how many may arrive twice stands above the button before it is pressed.",
    "Whoever sends does it by a press. Nothing is sent when a reason is chosen.",
  ],
  examples: [
    {
      title: "Notices to other companies",
      kind: "good",
      code: `import * as React from "react"
import { type Delivery, DeliveryLog, type DeliveryLogLabels } from "@/components/ui/delivery-log"

const labels: DeliveryLogLabels = {
  sum: ({ all, arrived, stopped }) => \`\${arrived} of \${all} arrived. \${stopped} wait for you.\`,
  reasons: "Why it is stuck", all: "Everything sent", to: (names) => names.join(", "),
  arrived: (tries) => (tries === 1 ? "Arrived" : \`Arrived on try \${tries}\`), next: (number, length) => \`Try \${number} in \${length}\`,
  stopped: (tries) => \`Stopped after \${tries} tries\`, sending: "Sending",
  before: (count, to, repeats) => \`\${count} go to \${to.join(", ")}. \${repeats} of them may arrive twice.\`,
  again: (count) => \`Send these \${count} again\`, againOne: "Send this one again", failed: "That did not work. Nothing was sent.",
  none: "Nothing is stuck for this reason any more.", attempt: (number) => \`Try \${number}\`,
}

export function Notices({ sent, now, send }: { sent: Delivery[]; now: string; send: (ids: string[]) => Promise<void> }) {
  const [open, setOpen] = React.useState<string[]>([])
  return (
    <DeliveryLog label="Notices" deliveries={sent} now={now} value={open} onValueChange={setOpen} onResend={send} locale="en-GB" labels={labels} />
  )
}`,
    },
    {
      title: "Green and red for what arrived",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { DeliveryLog, type DeliveryLogProps } from "@/components/ui/delivery-log"

export function Notices(props: DeliveryLogProps) {
  return <DeliveryLog {...props} className="[&_li]:text-[#16a34a]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["button", "rolling-number", "theme"],
  lib: ["deliveries", "draw", "long-list", "plate", "rove", "time", "use-once"],
  screen: {
    unavailable: "Sending again acts on another system. An agent says what is stuck and why, and a person sends it.",
  },
  changelog: [
    { version: "0.1.1", notes: "On a phone with much larger text, its buttons stay on the screen." },
    { version: "0.1.0", notes: "First version." },
  ],
})

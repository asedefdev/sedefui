import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "delivery-track",
  title: "Delivery Track",
  kind: "component",
  group: "Process",
  version: "0.1.0",
  tier: "pro",
  summary:
    "Where a delivery is, on the times that were agreed. A delay goes on to every later stop, and it says in words which one will be missed.",
  keywords: [
    "shipment",
    "tracking",
    "tour",
    "route",
    "truck",
    "stops",
    "estimated arrival",
    "time window",
    "delay",
    "logistics",
    "courier",
  ],
  useWhen: [
    "Somebody asks when a delivery comes, and what a delay means for the stops after it.",
    "Stops have agreed times, such as at a gate or a building site.",
  ],
  avoidWhen: [
    { when: "The steps have no times, such as in a form.", use: "Stepper." },
    { when: "Many things run at the same time.", use: "Schedule." },
    { when: "Only what already happened counts.", use: "Timeline." },
    { when: "The road on a map matters.", use: "A map service. This part knows times and no roads." },
  ],
  parts: [
    {
      name: "DeliveryTrack",
      description:
        "Where a delivery is, on the time that was agreed. A delay goes on to every later stop, and it says which one will be missed. The app gives the time of the place in now, and how late the next stop will probably be in delay.",
    },
  ],
  variants: [
    { prop: "onDelayChange", value: "undefined", meaning: "The track can only be read, such as for a customer." },
    { prop: "stops", value: "window", meaning: "The agreed time is filled. Coming after it counts as missed." },
    { prop: "stops", value: "slack", meaning: "Minutes that can be made up there, such as a shorter break." },
  ],
  accessibility: [
    "Where it goes next, by how much that has moved and what will be missed are one sentence that is read out.",
    "Every stop has its agreed time, its real or expected time and the difference as text. The picture only repeats them.",
    "The truck is a slider: the arrow keys change the delay by 5 minutes, Page Up and Page Down by 30, and Home takes it back to the plan.",
    "From right to left the time runs the other way, and so do the arrow keys and the truck.",
  ],
  examples: [
    {
      title: "A tour with agreed times",
      kind: "good",
      code: `import { DeliveryTrack, type DeliveryTrackLabels, type RouteStop } from "@/components/ui/delivery-track"

const labels: DeliveryTrackLabels = {
  next: (stop, time) => \`\${stop} at \${time}\`,
  here: (stop) => \`Unloading in \${stop}\`,
  done: "Everything is delivered",
  moved: (minutes) => (minutes === 0 ? "As promised" : minutes > 0 ? \`\${minutes} minutes later than promised\` : \`\${-minutes} minutes earlier than promised\`),
  outlook: (missed) => (missed.length ? \`The agreed time in \${missed.join(" and ")} will be missed\` : "All agreed times will be kept"),
  state: (_kind, minutes) => (minutes === 0 ? "on time" : minutes > 0 ? \`\${minutes} min later\` : \`\${-minutes} min earlier\`),
  window: (range) => \`Agreed \${range}\`,
  pull: "Expected delay in minutes",
  empty: "No stop is planned yet",
}

export function Tour({ stops, now, delay, setDelay }: { stops: RouteStop[]; now: string; delay: number; setDelay: (minutes: number) => void }) {
  return (
    <DeliveryTrack
      label="Tour 118"
      stops={stops}
      now={now}
      delay={delay}
      onDelayChange={setDelay}
      locale="en-GB"
      labels={labels}
    />
  )
}`,
    },
    {
      title: "A raw button that adds a delay",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { DeliveryTrack, type DeliveryTrackProps } from "@/components/ui/delivery-track"

export function Tour({ late, ...props }: DeliveryTrackProps & { late: (minutes: number) => void }) {
  return (
    <div>
      <button onClick={() => late(30)}>30 minutes later</button>
      <DeliveryTrack {...props} />
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["rolling-number", "theme"],
  lib: ["pull", "route", "rove", "time", "use-size"],
  screen: { unavailable: "The stops and their times come from the app. An agent may name a delay in its answer." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

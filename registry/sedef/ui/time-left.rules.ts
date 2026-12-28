import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "time-left",
  title: "Time Left",
  kind: "component",
  group: "Display",
  version: "0.1.0",
  tier: "free",
  summary: "How much time is left to answer or to go on, and what happens when it is up.",
  keywords: ["countdown", "timer", "deadline", "time remaining", "expires", "expiry", "session timeout", "time limit"],
  useWhen: [
    "Somebody has to answer in time, and something happens when nobody does.",
    "A right or a session ends, such as the access of an agent.",
  ],
  avoidWhen: [
    { when: "It says how far some work is.", use: "Agent Run, or Indicators." },
    { when: "The end is days away, and nobody has to act yet.", use: "The date, as plain text." },
    { when: "It only pushes people to buy faster.", use: "Nothing. A made-up end is a lie." },
  ],
  parts: [
    {
      name: "TimeLeft",
      description:
        "The time, a bar that runs out, and one sentence. children says what happens when it is up, and after what has happened then. action holds a button that gives more time. It counts by itself from start to end.",
    },
  ],
  variants: [
    { prop: "variant", value: "default", meaning: "Large, with its bar and its sentence. For a decision that waits." },
    { prop: "variant", value: "line", meaning: "One line of small text, for a row or a header." },
  ],
  accessibility: [
    "The words of labels are read out when little time is left and when it is up. The seconds are not.",
    "Give people more time where you can, with a button in action. Say in children what happens without an answer.",
    "It only shows the time. The server decides when it is up, by its own clock.",
    "Nothing starts by itself when the time is up. Say in after what the app or the agent did.",
  ],
  examples: [
    {
      title: "An agent waits for an answer",
      kind: "good",
      code: `import { Button } from "@/components/ui/button"
import { TimeLeft } from "@/components/ui/time-left"

export function AnswerIn({ asked, until, onLonger }: { asked: string; until: string; onLonger: () => void }) {
  return (
    <TimeLeft start={asked} end={until} locale="en-GB" labels={{ left: "left", soon: "left, answer soon", over: "Time is up" }} after="No answer came. The agent waits, and has paid nothing." action={<Button size="sm" variant="secondary" onClick={onLonger}>Add 30 min</Button>}>
      Without an answer, the agent waits and pays nothing.
    </TimeLeft>
  )
}`,
    },
    {
      title: "Red from the start",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { TimeLeft } from "@/components/ui/time-left"

export function AnswerIn({ asked, until }: { asked: string; until: string }) {
  return <TimeLeft className="text-[#dc2626]" start={asked} end={until} locale="en-GB" labels={{ left: "left", soon: "left", over: "Time is up" }} />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "rolling-number"],
  lib: ["time", "use-now"],
  screen: {
    parts: [
      {
        name: "TimeLeft",
        children: "none",
        events: ["extend"],
        props: {
          source: {
            type: "source",
            required: true,
            description: "When it began and when it ends, as the app records it. An agent cannot set its own end.",
          },
          consequence: {
            type: "text",
            required: true,
            maxLength: 160,
            description: "What happens when the time is up.",
          },
          variant: { type: "choice", options: ["default", "line"], description: "Large, or one line of small text." },
        },
      },
    ],
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

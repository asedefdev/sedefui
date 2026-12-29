import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "built-screen",
  title: "Built Screen",
  kind: "component",
  group: "Agent",
  version: "0.1.0",
  tier: "pro",
  summary:
    "An agent describes the screen it wants to make. The description is held against the rules first, and nothing is shown that breaks one.",
  keywords: [
    "generative ui",
    "generated interface",
    "ai generated screen",
    "policy check",
    "guardrails",
    "validation",
    "compose a page",
    "dashboard builder",
    "json to ui",
  ],
  useWhen: [
    "An agent puts a screen together for one job, such as a list of what is overdue.",
    "A screen must not show or do what the person has no right to.",
  ],
  avoidWhen: [
    { when: "The screen is made once, by a developer.", use: "Page Header and the parts it needs." },
    { when: "The agent wants to change records, and not a screen.", use: "Impact Preview." },
    { when: "People choose the fields and rules themselves.", use: "Rules." },
  ],
  parts: [
    {
      name: "BuiltScreen",
      description:
        "The lines of the description with the rule each of them breaks, and beside them the screen when all of them are right.",
    },
  ],
  variants: [
    {
      prop: "lines",
      value: "about 10 at most",
      meaning:
        "What the agent wants to put there, in words that people understand. The app holds each one against its rules, on the server.",
    },
    {
      prop: "state",
      value: "broken",
      meaning:
        "The line breaks a rule. Say which one in rule. The screen stays away until the line is changed or left out.",
    },
    {
      prop: "instead",
      value: "a few words",
      meaning:
        "What the agent offers. When a person takes it, change the text of the line and set its state to changed.",
    },
    {
      prop: "children",
      value: "one for each part",
      meaning:
        "Draw them from parts that you know. The agent describes, and never writes code. Do not work out what breaks a rule and count on this component to hide it.",
    },
  ],
  accessibility: [
    "Which rule is broken stands in words under the line.",
    "How many lines break a rule is read out when it changes.",
    "The screen is not in the page while it is held back, so nobody can reach it with the keyboard either.",
  ],
  examples: [
    {
      title: "What is overdue",
      kind: "good",
      code: `import * as React from "react"
import { BuiltScreen, type BuiltScreenLabels, type BuiltScreenLine } from "@/components/ui/built-screen"

const labels: BuiltScreenLabels = {
  lines: "What the agent wants to make",
  screen: "The screen",
  state: {
    waiting: "Not looked at yet",
    now: "Is held against the rules",
    kept: "Keeps the rules",
    changed: "Changed, and it keeps the rules now",
    out: "Left out of the screen",
  },
  leaveOut: "Leave it out",
  takeBack: "Take that back",
  status: ({ at, lines, broken }) => (at ? \`Line \${at} of \${lines}\` : broken ? \`\${broken} break a rule\` : "Every line keeps the rules"),
  waiting: "It is drawn when every line was looked at",
  broken: "Nothing is drawn while a line breaks a rule",
}

export function OverdueScreen({ lines, fix, parts }: {
  lines: BuiltScreenLine[]
  fix: (line: string, how: "instead" | "out" | undefined) => void
  parts: { id: string; view: React.ReactNode }[]
}) {
  return (
    <BuiltScreen title="Overdue invoices" lines={lines} onFix={fix} labels={labels}>
      {parts.map(({ id, view }) => <React.Fragment key={id}>{view}</React.Fragment>)}
    </BuiltScreen>
  )
}`,
    },
    {
      title: "A part with a color of its own",
      kind: "bad",
      violates: "no-raw-values",
      code: `export function Overdue({ sum }: { sum: string }) {
  return <p className="rounded-lg bg-[#fee2e2] p-4 text-[#991b1b]">{sum}</p>
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["button", "theme"],
  lib: ["plate"],
  screen: {
    unavailable:
      "A screen that an agent has described cannot hold another one. Give the lines to the app, which checks them.",
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

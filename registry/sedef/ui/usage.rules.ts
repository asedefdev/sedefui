import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "usage",
  title: "Usage",
  kind: "component",
  group: "Numbers",
  version: "0.1.1",
  tier: "free",
  summary:
    "How much of a fixed allowance is used, and by whom. Each one has its own piece of the bar under its name, at its place in the whole.",
  keywords: [
    "quota",
    "allowance",
    "plan limit",
    "monthly limit",
    "storage",
    "meter",
    "percent used",
    "remaining",
    "token usage",
  ],
  useWhen: [
    "A plan gives a fixed amount for a time, and people want to know how much of it is left.",
    "Several agents, people or projects use up the same amount.",
  ],
  avoidWhen: [
    { when: "People set the limit themselves, or it is about money.", use: "Agent Spending." },
    { when: "The numbers are not parts of one whole.", use: "Indicators." },
    { when: "It is time that runs out.", use: "Time Left." },
    { when: "It says how far some work is.", use: "Agent Run." },
  ],
  parts: [
    {
      name: "Usage",
      description:
        "The share that is used, a bar, and who used it. value and the values of parts are percent of the whole allowance, from 0 to 100, not of what is used. Sort parts from the most to the least. They may be rounded: together they always end where the bar ends.",
    },
  ],
  variants: [
    {
      prop: "warnFrom",
      value: "number",
      meaning: "From here on it warns, with a mark and the words of labels.near. 80 by default.",
    },
    {
      prop: "value",
      value: "100",
      meaning: "Everything is used. It says so with labels.over. Say in reset when it goes on.",
    },
    { prop: "value", value: "between 0 and 1", meaning: "Written as less than 1 percent, never as nothing." },
    {
      prop: "parts[].face",
      value: "left out",
      meaning: "For what has no face anymore. Put all deleted agents into one part.",
    },
  ],
  accessibility: [
    "The bar is a meter with the name of the period. The share and the warning are read out in words.",
    "The warning is said in words. Its color only helps to find it. Keep near and over under 20 letters.",
    "Stop the work on the server when the allowance is used up. This only shows it.",
  ],
  examples: [
    {
      title: "The month of three assistants",
      kind: "good",
      code: `import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Usage } from "@/components/ui/usage"

interface Bot { id: string; name: string; share: number }

export function Month({ used, bots }: { used: number; bots: Bot[] }) {
  return (
    <Usage
      period="This month" reset="Starts again on the first of the month." value={used} locale="en-GB"
      parts={bots.map(({ id, name, share }) => ({ id, name, value: share, face: <Avatar kind="agent" size="sm"><AvatarFallback>{name.slice(0, 2)}</AvatarFallback></Avatar> }))}
      labels={{ near: "Almost used up", over: "Used up", empty: "Nothing used yet." }}
    />
  )
}`,
    },
    {
      title: "Red by hand",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Usage } from "@/components/ui/usage"

export function Month({ used }: { used: number }) {
  return <Usage className="text-[#dc2626]" period="This month" reset="Starts again on the first." value={used} locale="en-GB" labels={{ near: "Almost used up", over: "Used up", empty: "Nothing used yet." }} />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "badge", "rolling-number"],
  screen: {
    parts: [
      {
        name: "Usage",
        children: "none",
        events: [],
        props: {
          source: {
            type: "source",
            required: true,
            description:
              "How much is used and by whom, as the app counts it. An agent cannot say how much it has used itself.",
          },
        },
      },
    ],
  },
  changelog: [
    {
      version: "0.1.1",
      notes:
        "With very large text on a phone, the period and the names can still be read: what does not fit beside them goes below. The badge takes no room until it has something to say.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

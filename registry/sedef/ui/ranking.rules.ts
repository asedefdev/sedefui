import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "ranking",
  title: "Ranking",
  kind: "component",
  group: "Data",
  version: "0.1.0",
  tier: "free",
  summary: "What there is most of, and how far the others are behind it.",
  keywords: ["bar list", "top list", "leaderboard", "horizontal bars", "traffic sources", "top pages", "analytics"],
  useWhen: [
    "A few names have a number each, and the order is the message: sources, pages, places, reasons.",
    "Several such lists stand side by side.",
  ],
  avoidWhen: [
    { when: "The numbers change over time.", use: "Chart, or Trend." },
    { when: "They are the shares of one fixed allowance.", use: "Usage." },
    { when: "There are more than about ten, or people sort and search them.", use: "Table." },
  ],
  parts: [
    {
      name: "Ranking",
      description:
        "What there is most of, and how far the others are behind it. Sort items yourself, the most first. When the order changes, the rows slide to their new place.",
    },
  ],
  variants: [],
  accessibility: [
    "The name and the number are read out in order. The bar says nothing that the number does not say.",
    "A long name goes on in a second line and is never cut.",
  ],
  examples: [
    {
      title: "Where visitors come from",
      kind: "good",
      code: `import { Ranking } from "@/components/ui/ranking"

export function Sources({ sources }: { sources: { id: string; name: string; value: number }[] }) {
  return <Ranking label="Where visitors come from" locale="en-GB" empty="No visitors yet" items={sources} />
}`,
    },
    {
      title: "Colors that mean nothing",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Ranking } from "@/components/ui/ranking"

export function Sources({ sources }: { sources: { id: string; name: string; value: number }[] }) {
  return <Ranking className="bg-[#eef2ff]" label="Sources" locale="en-GB" empty="No visitors yet" items={sources} />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "rolling-number"],
  lib: [],
  screen: {
    parts: [
      {
        name: "Ranking",
        children: "none",
        events: [],
        props: {
          source: {
            type: "source",
            required: true,
            description: "The names and their numbers, as the app counts them. An agent cannot write a number itself.",
          },
          label: { type: "text", required: true, maxLength: 80, description: "Names the list." },
        },
      },
    ],
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

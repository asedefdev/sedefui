import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "difference",
  title: "Difference",
  kind: "component",
  group: "Display",
  version: "0.1.1",
  tier: "free",
  summary: "What changed between two texts. The rest steps back, and long stretches without a change are folded.",
  keywords: [
    "diff",
    "compare texts",
    "text comparison",
    "side by side",
    "redline",
    "changes",
    "before and after",
    "version compare",
    "contract changes",
  ],
  useWhen: [
    "Two versions of a contract, a rule or a letter lie there, and somebody has to know what is different.",
    "An agent or a person has rewritten something, and the whole text matters.",
  ],
  avoidWhen: [
    { when: "Each change is accepted or turned down by itself.", use: "Suggestions." },
    { when: "Fields of a record change, not a text.", use: "Impact Preview." },
    { when: "Somebody goes back and forth through many versions.", use: "Versions." },
    { when: "There is only one text.", use: "Code View." },
  ],
  parts: [
    {
      name: "Difference",
      description:
        "Both texts, side by side or one under the other, with the changed words dark, and arrows that go from change to change. It compares line by line first and then word by word, so give it texts whose paragraphs stand on lines of their own.",
    },
  ],
  variants: [
    {
      prop: "defaultView",
      value: "stacked",
      meaning: "The old line, and the new one under it. In little room it is always like that.",
    },
    {
      prop: "before, after",
      value: "up to some 100,000 lines",
      meaning:
        "They are compared at once. 200 changes are drawn at a time, and a button or the arrows bring the next ones.",
    },
  ],
  accessibility: [
    "What is gone and what is new are marked as such in the page, so a screen reader can say it. The old words are struck through, so nobody needs a color.",
    "The arrows bring the next change into sight, and the number of it is read out.",
    "Lines that are the same are read only once.",
    "A folded stretch is a button that says how many lines are in it.",
  ],
  examples: [
    {
      title: "The new version of a contract",
      kind: "good",
      code: `import { Difference, type DifferenceLabels } from "@/components/ui/difference"

const labels: DifferenceLabels = {
  view: "View", beside: "Side by side", stacked: "Stacked", change: (at, count) => \`Change \${at} of \${count}\`,
  previous: "The change before", next: "The next change", same: (lines) => \`\${lines} lines are the same\`, missing: "not there yet", gone: "taken out",
  more: (count) => \`Show \${count} more changes\`, none: "Both are the same",
}

export function ContractChanges({ old, now }: { old: string; now: string }) {
  return (
    <Difference
      label="What changed in the contract" before={{ name: "Version 2, 19 October", text: old }} after={{ name: "Version 3, 3 November", text: now }}
      labels={labels}
    />
  )
}`,
    },
    {
      title: "Green and red",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Difference, type DifferenceProps } from "@/components/ui/difference"

export function ContractChanges(props: DifferenceProps) {
  return <Difference {...props} className="[&_ins]:bg-[#dcfce7] [&_del]:bg-[#fee2e2]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "button", "rolling-number", "segmented-control"],
  lib: ["lines", "words"],
  screen: {
    parts: [
      {
        name: "Difference",
        children: "none",
        events: [],
        props: {
          label: {
            type: "text",
            required: true,
            maxLength: 80,
            description: "What was compared, such as What changed in the contract.",
          },
          beforeName: {
            type: "text",
            required: true,
            maxLength: 60,
            description: "The name of the old text, such as Version 2, 19 October.",
          },
          before: {
            type: "text",
            required: true,
            maxLength: 20000,
            description: "The old text. Each paragraph on a line of its own.",
          },
          afterName: { type: "text", required: true, maxLength: 60, description: "The name of the new text." },
          after: {
            type: "text",
            required: true,
            maxLength: 20000,
            description: "The new text. Each paragraph on a line of its own.",
          },
        },
      },
    ],
  },
  changelog: [
    {
      version: "0.1.1",
      notes: "On a phone with much larger text, its buttons go on in a second line instead of reaching past the edge.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "retention",
  title: "Retention",
  kind: "component",
  group: "Trust",
  version: "0.1.0",
  tier: "pro",
  summary:
    "How long things are kept, why, and what stops them from being deleted. The end of a bar is pulled, and it is said at once what would go.",
  keywords: [
    "data retention",
    "retention policy",
    "deletion schedule",
    "legal hold",
    "records management",
    "archive",
    "gdpr",
    "kvkk",
    "data lifecycle",
    "expiry",
  ],
  useWhen: [
    "A company decides how many years each kind of record stays, and has to say why.",
    "Somebody asks when something will be deleted, or what is holding it back.",
  ],
  avoidWhen: [
    { when: "It is one record that is deleted now.", use: "Two Step Button, or an Alert Dialog." },
    { when: "A single number is set, and nothing hangs on it.", use: "Slider, or Number Field." },
    {
      when: "The deletion runs by a rule with conditions of its own.",
      use: "Repeat for its time, and Impact Preview for what it changes.",
    },
  ],
  parts: [
    {
      name: "Retention",
      description:
        "A bar for each kind, and below it when it is deleted, because of what, and what stops that. It deletes nothing itself: value is what stands on the bars, saved is what holds.",
    },
  ],
  variants: [
    {
      prop: "kinds[].least",
      value: "a number of years",
      meaning: "What the law asks for. The bar cannot be pulled below it.",
    },
    {
      prop: "kinds[].hold",
      value: "a law suit or an inspection",
      meaning: "Its records stay, and are not counted among those that go.",
    },
    { prop: "most", value: "15", meaning: "Where the bed ends. Take a round number a little above the longest time." },
    { prop: "onValueChange", value: "left out", meaning: "The bars are only read." },
    {
      prop: "labels.save",
      value: "says how many would go",
      meaning: "A shorter time deletes records. Say the number in the button, so that nobody finds out afterwards.",
    },
  ],
  accessibility: [
    "Each bar is a slider that reads out its years. The arrow keys go year by year, Home to what the law asks for and End to the longest time.",
    "What would be deleted is read out after every step.",
    "The floor is said in words below the bars, not only drawn.",
    "A name chooses its bar without a pull.",
  ],
  examples: [
    {
      title: "Two kinds of records",
      kind: "good",
      code: `import * as React from "react"
import { type KeptKind, Retention, type RetentionLabels } from "@/components/ui/retention"

const labels: RetentionLabels = {
  years: (years) => \`\${years} years\`, bar: (name) => \`\${name}, years kept\`, deleted: "Deleted", because: "Because", stopped: "Stopped by",
  after: (years, since) => \`\${years} years after \${since}\`, least: (years, isThere) => (isThere ? "It cannot be less" : \`At least \${years} years\`),
  free: "No law asks for a time", nothing: "Nothing", nothingNote: "They go when their time is up",
  gone: (count, { name }) => \`\${count} \${name.toLowerCase()} would be deleted on 1 January.\`, back: "Go back",
  save: (changes, gone) => (gone ? \`Save, and delete \${gone} more\` : \`Save \${changes} changes\`),
}
interface Props { kinds: KeptKind[]; saved: Record<string, number>; save: (years: Record<string, number>) => Promise<void> }

export function KeepFor({ kinds, saved, save }: Props) {
  const [years, setYears] = React.useState(saved)
  return <Retention kinds={kinds} value={years} onValueChange={setYears} saved={saved} onSave={() => save(years)} labels={labels} />
}`,
    },
    {
      title: "Red bars",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Retention, type RetentionProps } from "@/components/ui/retention"

export function KeepFor(props: RetentionProps) {
  return <Retention {...props} className="[&_[role=slider]]:bg-[#dc2626]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "button", "rolling-number"],
  lib: ["plate", "pull", "use-once"],
  screen: {
    unavailable:
      "How long records are kept is decided by people who answer for it. An agent must not show or change it.",
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

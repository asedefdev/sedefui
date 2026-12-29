import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "links-map",
  title: "Links Map",
  kind: "component",
  group: "Data",
  version: "0.1.0",
  tier: "pro",
  summary:
    "How companies, people and records are linked. One stands in the middle, every line has a name, and the shortest way to a second one is written as sentences.",
  keywords: [
    "relationship graph",
    "network",
    "ownership",
    "shareholders",
    "beneficial owner",
    "know your customer",
    "entity links",
    "knowledge graph",
    "connections between records",
    "shortest path",
  ],
  useWhen: [
    "Somebody asks who is behind a company, or what a person has to do with it.",
    "Two records seem to have nothing in common, and somebody wants to know how they are linked.",
  ],
  avoidWhen: [
    { when: "Everybody has exactly one above them.", use: "Org Chart." },
    { when: "It is about steps that follow each other.", use: "Process Map." },
    { when: "It is about tables and their fields.", use: "Data Model." },
    { when: "It is about how much money goes from one to another.", use: "Money Flow." },
  ],
  parts: [
    {
      name: "LinksMap",
      description:
        "One record in the middle. What leads to it stands before it, and what it leads to stands after it, so every line reads as a sentence.",
    },
  ],
  variants: [
    {
      prop: "links",
      value: "several between the same two",
      meaning: 'They are one line with all names, such as "owns 60% of and runs".',
    },
    {
      prop: "goal",
      value: "the id of a second record",
      meaning: "The fewest links between the two are written beneath, and the first of them is a line in ink.",
    },
    {
      prop: "onGoalChange",
      value: "left out",
      meaning: "Nobody chooses the second record here. The app may still give one.",
    },
    {
      prop: "records",
      value: "more than seven on one side",
      meaning: "Six are shown at once, and a button shows the next six. The way on always comes first.",
    },
  ],
  accessibility: [
    "Each side is a list of buttons. The words on the line are read with the name.",
    "After a press the keyboard is on the record in the middle, and its name is read.",
    "The arrow keys go from the middle to either side, and up and down in it. They turn with the direction of reading.",
    "The way between two records is text, so nobody has to follow a line with their eyes.",
    "On a narrow screen the sides stand above and beneath the middle, and the words stand beside the names instead of on lines.",
  ],
  examples: [
    {
      title: "Who is behind a supplier",
      kind: "good",
      code: `import * as React from "react"
import { type LinkedRecord, LinksMap, type LinksMapLabels, type RecordLink } from "@/components/ui/links-map"

const labels: LinksMapLabels = {
  goal: "How is it linked to", show: "Show all", clear: "Clear", nothing: "Nothing has this name.",
  step: (from, link, to) => <>{from} {link} {to}.</>, steps: (count) => \`Links between them: \${count}.\`,
  apart: (one, other) => \`Nothing links \${one} and \${other}.\`,
  others: (from, to, all) => \`\${from} to \${to} of \${all}, show others\`, alone: "Nothing is linked to it yet.",
}

export function Behind({ records, links, supplier }: { records: LinkedRecord[]; links: RecordLink[]; supplier: string }) {
  const [middle, setMiddle] = React.useState(supplier)
  const [goal, setGoal] = React.useState<string>()
  return (
    <LinksMap
      label="Who is behind it" records={records} links={links} value={middle} onValueChange={setMiddle}
      goal={goal} onGoalChange={setGoal} locale="en-GB" labels={labels}
    />
  )
}`,
    },
    {
      title: "A color for every kind",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { LinksMap, type LinksMapProps } from "@/components/ui/links-map"

export function Behind(props: LinksMapProps) {
  return <LinksMap {...props} className="[&_path]:stroke-[#f97316]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["combobox", "rolling-number", "theme"],
  lib: ["links", "pull", "rove"],
  screen: { unavailable: "It needs all records and their links, and an agent does not write those itself." },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

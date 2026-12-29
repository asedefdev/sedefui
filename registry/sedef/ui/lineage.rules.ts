import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "lineage",
  title: "Lineage",
  kind: "component",
  group: "Data",
  version: "0.1.0",
  tier: "pro",
  summary:
    "Where a number comes from, and what would change with it. Only the way of the chosen one is dark. Wide, it is read from left to right, and on a phone from top to bottom.",
  keywords: [
    "data lineage",
    "dependency graph",
    "impact analysis",
    "upstream",
    "downstream",
    "data flow",
    "provenance",
    "dag",
    "data catalog",
    "table dependencies",
  ],
  useWhen: [
    "Somebody asks which tables a number in a report is made from.",
    "A table is about to change, and it matters what breaks.",
    "A number looks wrong, and one of its sources may be old.",
  ],
  avoidWhen: [
    { when: "It is about how records belong together, with their fields.", use: "Data Model." },
    { when: "Steps of work follow each other.", use: "Process Map." },
    { when: "Amounts of money go from one place to another.", use: "Money Flow." },
    { when: "One value of a record was taken from a document.", use: "Field Origin." },
  ],
  parts: [
    {
      name: "Lineage",
      description:
        "Where a number comes from, and what would change with it. Only the way of the chosen one is dark. Wide, it is read from left to right, and on a phone from top to bottom.",
    },
  ],
  variants: [
    {
      prop: "defaultWay",
      value: '"to"',
      meaning: "Begins with what depends on it, for somebody who is about to change it.",
    },
    {
      prop: "nodes[].late",
      value: '"3 days old"',
      meaning: "It stands at the name in amber words, and all that is made from it says that it may be wrong.",
    },
    {
      prop: "most",
      value: "40",
      meaning:
        "Of a larger picture only the nearest to the chosen one are drawn. A name says how many of its neighbors are left out, and a press brings them.",
    },
  ],
  accessibility: [
    "It is a list of buttons in the order in which they are made, with one stop for Tab. Each one says what it is made from.",
    "The arrow keys go along the links and to the neighbors above and below. On a page from right to left the picture and the keys turn around.",
    "The lines are for the eye. The sentence above says how many there are on the way, and whether one of them is late.",
    "Links cross only where they cannot do without. Those that close a circle are drawn as well.",
  ],
  examples: [
    {
      title: "Where the net revenue comes from",
      kind: "good",
      code: `import * as React from "react"
import { Lineage, type LineageLabels, type LineageLink, type LineageNode } from "@/components/ui/lineage"

const labels: LineageLabels = {
  way: "Which side to look at", from: "Where it comes from", to: "What depends on it",
  madeFrom: (name, count) => \`\${name} is made from \${count} others.\`,
  changes: (name, count) => \`If \${name} changes, \${count} others change.\`,
  late: (nodes) => \`\${nodes.map((one) => one.name).join(", ")} is late, so this may be wrong.\`,
  more: (count) => \`\${count} more\`, reads: (names) => \`Made from \${names.join(", ")}\`,
}

export function Origin({ nodes, links }: { nodes: LineageNode[]; links: LineageLink[] }) {
  const [node, setNode] = React.useState("net")
  return <Lineage label="Where the numbers come from" nodes={nodes} links={links} value={node} onValueChange={setNode} labels={labels} />
}`,
    },
    {
      title: "A color for each kind of table",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { Lineage, type LineageProps } from "@/components/ui/lineage"

export function Origin(props: LineageProps) {
  return <Lineage {...props} className="[&_path]:stroke-[#8b5cf6]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["rolling-number", "segmented-control", "theme"],
  lib: ["lineage", "use-size"],
  screen: {
    unavailable:
      "It draws how the tables of the app hang together. An agent names in a Sourced Answer where a number comes from.",
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

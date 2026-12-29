import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "compare-lines",
  title: "Compare Lines",
  kind: "component",
  group: "Numbers",
  version: "0.1.0",
  tier: "free",
  summary:
    "Several lines on one scale. One is ink and the others step back, each has its name at its end, and all of them can begin at the same point.",
  keywords: [
    "multi line chart",
    "line chart",
    "series",
    "comparison",
    "indexed",
    "rebase",
    "benchmark",
    "growth",
    "branches",
    "legend",
    "spaghetti chart",
  ],
  useWhen: [
    "Two to twelve branches, products or teams are compared over time.",
    "People follow one of them and want to see the others around it.",
    "The question is who grew faster, although they are not equally large.",
  ],
  avoidWhen: [
    { when: "There is one line, and people ask where it is going.", use: "Trend." },
    { when: "The lines add up to a total that matters as well.", use: "Layers." },
    { when: "There are more than twelve.", use: "Trend Cell, in the rows of a table." },
    { when: "Only the latest numbers are compared.", use: "Ranking." },
  ],
  parts: [
    {
      name: "CompareLines",
      description:
        "The number of the line in front, the drawing, and the names at the ends of the lines. A press on a name or on a line brings it to the front.",
    },
  ],
  variants: [
    {
      prop: "start",
      value: "a place in dates",
      meaning:
        "All lines begin there at the same point and show how much they changed since. Whoever came later begins on their own first day. Without it they show their amounts.",
    },
    {
      prop: "onStartChange",
      value: "set",
      meaning: "People choose between the two, and pull the start. Leave it out when only the amounts make sense.",
    },
    {
      prop: "values",
      value: "undefined at a place",
      meaning: "Nobody knows the number. The line has a gap there and is not drawn over it.",
    },
    { prop: "dates", value: "400 at most", meaning: "A line has no room for more. Add up days to weeks before that." },
  ],
  accessibility: [
    "The names are a group of radio buttons. The arrow keys go from one to the next, in the order of the lines.",
    "Names never lie on each other, and on a phone each is 40 pixels high.",
    "The start is a slider. The arrow keys, Home and End move it, and it says its date.",
    "The same numbers stand in a table for screen readers.",
    "No line is told apart by its color.",
  ],
  examples: [
    {
      title: "Orders of every branch",
      kind: "good",
      code: `import * as React from "react"
import { CompareLines, type ComparedLine, type CompareLinesLabels } from "@/components/ui/compare-lines"

const euro = new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR", notation: "compact" })
const labels: CompareLinesLabels = {
  amounts: "Amounts", change: "Same start", by: "How to compare", start: "Where all begin", date: "Week",
  at: (date, since) => \`in the week of \${date}\${since ? \`, compared with \${since}\` : ""}\`,
  rank: ({ place, count }) => \`number \${place} of \${count}\`,
}

export function Branches({ weeks, lines }: { weeks: string[]; lines: ComparedLine[] }) {
  const [branch, setBranch] = React.useState<string>()
  const [start, setStart] = React.useState<number>()
  return (
    <CompareLines
      label="Orders" dates={weeks} lines={lines} format={(value) => euro.format(value)} locale="en-GB" labels={labels}
      value={branch} onValueChange={setBranch} start={start} onStartChange={setStart} empty="There is nothing to compare yet."
    />
  )
}`,
    },
    {
      title: "A color for every branch",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { CompareLines, type CompareLinesProps } from "@/components/ui/compare-lines"

export function Branches(props: CompareLinesProps) {
  return <CompareLines {...props} className="[&_path]:stroke-[#2563eb]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "rolling-number", "segmented-control"],
  lib: ["axis", "draw", "rove", "time", "use-size"],
  screen: {
    parts: [
      {
        name: "CompareLines",
        children: "none",
        events: [],
        props: {
          label: { type: "text", required: true, maxLength: 80, description: "Says what is compared, such as Orders." },
          source: {
            type: "source",
            required: true,
            description: "The dates and the lines, as the app counts them. An agent cannot give numbers of its own.",
          },
        },
      },
    ],
  },
  changelog: [{ version: "0.1.0", notes: "First version." }],
})

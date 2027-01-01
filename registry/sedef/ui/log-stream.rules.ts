import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "log-stream",
  title: "Log Stream",
  kind: "component",
  group: "Data",
  version: "0.1.2",
  tier: "pro",
  summary:
    "What systems write, line by line, as it comes. Whoever reads further up stays where they are, equal lines are one with a count, and a search marks and hides nothing.",
  keywords: [
    "log viewer",
    "live logs",
    "tail",
    "console output",
    "event stream",
    "server logs",
    "log search",
    "virtual list",
    "error log",
    "observability",
  ],
  useWhen: [
    "Somebody has to see what a system does right now, and what it did just before something went wrong.",
    "Lines come faster than anybody reads, and most of them say the same.",
  ],
  avoidWhen: [
    { when: "It has to be proved who did what.", use: "Audit Trail." },
    { when: "It is what an agent did, step by step.", use: "Agent Trace." },
    { when: "A text of fixed length is looked at and quoted.", use: "Code View." },
    { when: "Deliveries to another system are followed one by one.", use: "Delivery Log." },
  ],
  parts: [
    {
      name: "LogStream",
      description:
        "What systems write, line by line, as it comes. Whoever reads further up stays where they are, equal lines are one with a count, and a search marks and hides nothing.",
    },
  ],
  variants: [
    {
      prop: "lines",
      value: "a new list",
      meaning:
        "Put new lines at the end, and take the oldest away whenever you like. Keep the objects of the old ones, so that only the new ones have to be looked at. 100,000 lines are fine. When something above has changed, give a new object for each line that is another one now, and the list is folded again.",
    },
    {
      prop: "value",
      value: "the id of a line",
      meaning:
        "The line that somebody chose, here or elsewhere in the app. One from elsewhere comes into sight, and the list stands still there.",
    },
    {
      prop: "lines[].level",
      value: '"error"',
      meaning: "The line begins with the word and is heavier. The strip at the side shows where errors are.",
    },
    {
      prop: "lines[].same",
      value: '"retry"',
      meaning:
        "Lines with the same word that follow each other become one, although a number in them differs. The last one is shown.",
    },
    {
      prop: "lines[].fields",
      value: '{ invoice: "INV-20902" }',
      meaning: "What else is known. It is searched, and shown when the line is chosen.",
    },
  ],
  accessibility: [
    "The list is one stop for Tab. The arrow keys, Page Up, Page Down and Home choose a line, and from then on nothing moves. End goes to the newest and follows again. Escape lets go of the line, and below the list stands the last error again.",
    "New lines are not read out, because nobody could stop them. The sentence beside the search says whether the list moves.",
    "Error and warning are words. The marks at the side are for the eye, and the search and the keys reach the same places.",
    "Only the lines near the ones in sight are in the page. Use the search that is built in.",
  ],
  examples: [
    {
      title: "What the systems of a finance team write",
      kind: "good",
      code: `import * as React from "react"
import { type LogLine, LogStream, type LogStreamLabels } from "@/components/ui/log-stream"

const labels: LogStreamLabels = {
  search: "Mark a word", found: (at, count) => \`\${at} of \${count}\`, notFound: "Not found", before: "Place before", next: "Next place",
  levels: { error: "Error", warning: "Warning" },
  follows: (lines) => \`\${lines} lines. New ones come in below.\`, stays: (lines) => \`\${lines} lines. It stands still while you read.\`,
  newer: (lines) => (lines ? \`\${lines} new lines\` : "To the newest"),
  times: (many) => \`\${many} times\`, between: (many, from, to) => \`\${many} times, from \${from} to \${to}\`,
  unchosen: (level) => (level ? \`The last \${level}\` : "No error so far"), copy: "Copy line", copied: "Copied", refused: (keys) => \`Press \${keys}\`,
}

export function Now({ lines }: { lines: LogLine[] }) {
  const [line, setLine] = React.useState<string>()
  return <LogStream label="What the systems write" lines={lines} value={line} onValueChange={setLine} locale="en-GB" labels={labels} />
}`,
    },
    {
      title: "The colors of a terminal",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { LogStream, type LogStreamProps } from "@/components/ui/log-stream"

export function Now(props: LogStreamProps) {
  return <LogStream {...props} className="bg-[#000000] text-[#22c55e]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["button", "copy-value", "input", "rolling-number", "theme", "unfold"],
  lib: ["data-tree", "draw", "find-field", "log-lines", "long-list", "names", "time"],
  screen: { unavailable: "It shows live lines. An agent quotes in its answer the line that matters, and links there." },
  changelog: [
    {
      version: "0.1.2",
      notes: "With very large text on a phone, how often a line came stands beside it, and its source can be read.",
    },

    {
      version: "0.1.1",
      notes: "What stands in it for screen readers only no longer makes the area around it scroll as well.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

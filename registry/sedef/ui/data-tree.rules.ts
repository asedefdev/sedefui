import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "data-tree",
  title: "Data Tree",
  kind: "component",
  group: "Data",
  version: "0.1.2",
  tier: "free",
  summary:
    "Nested data, such as what another system sent. A closed row says what is in it, a search opens what holds it, and against another version only the difference is marked.",
  keywords: [
    "json viewer",
    "json tree",
    "payload",
    "object inspector",
    "nested data",
    "api response",
    "json diff",
    "xml",
    "webhook payload",
    "copy path",
  ],
  useWhen: [
    "Somebody has to read what another system sent, and find one value in it.",
    "The path of a value is needed, to write it into a rule or a formula.",
    "Two versions of nested data are compared, such as an order and its confirmation.",
  ],
  avoidWhen: [
    { when: "It is one record that people know, with a field for each value.", use: "Record." },
    { when: "The text matters line by line, as it was written.", use: "Code View." },
    { when: "Each row has an amount, such as accounts or places.", use: "Tree List." },
    { when: "Two texts are compared.", use: "Difference." },
  ],
  parts: [
    {
      name: "DataTree",
      description:
        "Nested data, such as what another system sent. A closed row says what is in it, a search opens what holds it, and against another version only the difference is marked.",
    },
  ],
  variants: [
    {
      prop: "before",
      value: "another version",
      meaning:
        "The old value is struck beside the new one, and a closed row counts its changes. Records in a list are the same when their id is, wherever they stand.",
    },
    { prop: "defaultOpen", value: '["lines", "lines[0]"]', meaning: "The paths of what is open at first." },
    {
      prop: "value",
      value: '"lines[2].price"',
      meaning: "The chosen row. What holds it is open when it is there from the start.",
    },
    { prop: "rows", value: "12", meaning: "How many rows can be seen at once. The rest scrolls." },
  ],
  accessibility: [
    "It is a tree with one stop for Tab. Up and down go from row to row, the arrow that points inward opens, the other one closes or goes to what holds the row, and Page Up, Page Down, Home and End go further.",
    "Enter in the search goes to the next place, and Shift Enter to the one before.",
    "Only the rows near the ones in sight are in the page, so 10,000 fields open as fast as ten. The search of the browser finds only those, so use the one that is built in.",
    "New, gone and changed are also said in words, because a struck value cannot be heard.",
    "Data is written as it was sent. A text that looks like a number wears quotes.",
  ],
  examples: [
    {
      title: "An order and its confirmation",
      kind: "good",
      code: `import * as React from "react"
import { DataTree, type DataTreeLabels } from "@/components/ui/data-tree"

const labels: DataTreeLabels = {
  search: "Find a name or a value", found: (at, count) => \`\${at} of \${count}\`, notFound: "Not found", before: "Place before", next: "Next place",
  items: (count) => \`\${count} items\`, fields: (count) => \`\${count} fields\`, changes: (count) => \`\${count} changes\`,
  onlyChanges: "Only what changed", isNew: "New", isGone: "Gone", pick: "Press a row to see its path.",
  copyPath: "Copy path", copyValue: "Copy value", copied: "Copied", refused: (keys) => \`Press \${keys}\`,
}

export function Answer({ confirmed, ordered }: { confirmed: object; ordered: object }) {
  const [path, setPath] = React.useState("")
  return (
    <DataTree label="Answer to the order" data={confirmed} before={ordered} value={path} onValueChange={setPath} labels={labels} />
  )
}`,
    },
    {
      title: "A color for each kind of value",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { DataTree, type DataTreeProps } from "@/components/ui/data-tree"

export function Answer(props: DataTreeProps) {
  return <DataTree {...props} className="[&_mark]:bg-[#fde047]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["copy-value", "input", "rolling-number", "switch", "theme"],
  lib: ["data-tree", "find-field", "long-list", "names"],
  screen: {
    unavailable:
      "It shows data as another system sent it. An agent names the values that matter in a Record, and says where they come from.",
  },
  changelog: [
    {
      version: "0.1.2",
      notes: "With very large text on a phone, a value stands under its name, and both can be read.",
    },

    {
      version: "0.1.1",
      notes: "On a phone with much larger text, its buttons go on in a second line instead of reaching past the edge.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

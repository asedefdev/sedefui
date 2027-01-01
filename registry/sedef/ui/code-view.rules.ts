import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "code-view",
  title: "Code View",
  kind: "component",
  group: "Display",
  version: "0.1.5",
  tier: "free",
  summary:
    "Text whose lines have an address. A press on a number marks its line, and Shift or a pull marks more of them.",
  keywords: [
    "code block",
    "source code",
    "snippet",
    "line numbers",
    "log viewer",
    "json",
    "sql",
    "copy code",
    "highlight lines",
    "raw text",
    "git diff",
    "patch",
  ],
  useWhen: [
    "Somebody has to see a query, a record, a log or a rule exactly as it is.",
    "Somebody has to see what an agent changed in the code. Give filesOfPatch what git diff writes.",
    "People talk about one line of it, and send each other its address.",
  ],
  avoidWhen: [
    { when: "Two texts are compared.", use: "Difference." },
    { when: "A single value is copied, such as an address or a number.", use: "Copy Value." },
    { when: "Somebody writes.", use: "Textarea, or Editor." },
    { when: "It is an answer of an agent with code between the words.", use: "Rich Text." },
  ],
  parts: [
    {
      name: "CodeView",
      description:
        "One text or several, the numbers of the lines, and a button that says what it will copy. There are no colors: what holds the text together is dark, and what is only said about it steps back.",
    },
  ],
  variants: [
    {
      prop: "marked",
      value: "[4, 6]",
      meaning:
        "The plate lies behind these lines. If they are out of sight, for example after a link was opened, they are brought into sight.",
    },
    { prop: "files[].plain", value: "true", meaning: "A log or a letter. No word is darker than the others." },
    {
      prop: "files[].patch",
      value: "true",
      meaning:
        "What git says has changed. New lines have a ground, and old ones are struck. filesOfPatch makes such texts from what git diff writes.",
    },
    { prop: "files", value: "more than five", meaning: "They are chosen from a menu." },
    {
      prop: "labels.search",
      value: "words",
      meaning:
        "People can search in the text. Every place is marked and counted, Enter goes to the next one, and Shift and Enter to the one before.",
    },
    { prop: "rows", value: "12", meaning: "How many lines can be seen at once. The rest scrolls." },
    { prop: "onMarkedChange", value: "left out", meaning: "Nothing can be marked, and the button copies everything." },
  ],
  accessibility: [
    "The numbers are one stop for Tab. The arrow keys go from line to line, Page Up, Page Down, Home and End further, and with Shift they mark. Enter marks one line.",
    "Only the lines near the ones in sight are in the page, so 100,000 of them are as fast as ten. The search of the browser finds only those, so give the labels of the search for a long log. Control and F, or Command and F, then goes to it, and pressed again to that of the browser.",
    "In a patch, labels.added and labels.removed are read out before a line, because its ground cannot be heard.",
    "Code is read from left to right on every page.",
    "A line that is broken goes on under itself and keeps its one number.",
  ],
  examples: [
    {
      title: "A query and the record it found",
      kind: "good",
      code: `import * as React from "react"
import { type CodeFile, type CodeLines, CodeView, type CodeViewLabels } from "@/components/ui/code-view"

const labels: CodeViewLabels = {
  file: "Text", wrap: "Break long lines", line: (from, to) => (to ? \`Lines \${from} to \${to}\` : \`Line \${from}\`), all: (count, name) => \`\${count} lines in \${name}\`,
  copy: (lines) => (lines === 0 ? "Copy all" : lines === 1 ? "Copy line" : "Copy lines"), link: "Copy link", copied: "Copied", refused: (keys) => \`Press \${keys}\`,
}

export function Behind({ files, address }: { files: CodeFile[]; address: string }) {
  const [file, setFile] = React.useState(files[0]!.id)
  const [lines, setLines] = React.useState<CodeLines>()
  return (
    <CodeView
      label="Behind the list" files={files} value={file} onValueChange={setFile} marked={lines} onMarkedChange={setLines}
      linkTo={({ id }, [from, to]) => \`\${address}#\${id}:\${from}-\${to}\`} labels={labels}
    />
  )
}`,
    },
    {
      title: "Colors for the words",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { CodeView, type CodeViewProps } from "@/components/ui/code-view"

export function Behind(props: CodeViewProps) {
  return <CodeView {...props} className="[&_code]:text-[#22c55e]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: [
    "theme",
    "button",
    "copy-value",
    "dropdown-menu",
    "rolling-number",
    "segmented-control",
    "switch",
  ],
  lib: ["choice", "shortcut", "sides", "use-copy"],
  screen: {
    parts: [
      {
        name: "CodeView",
        children: "none",
        events: [],
        props: {
          label: {
            type: "text",
            required: true,
            maxLength: 80,
            description: "What the text is, such as The query behind this list.",
          },
          name: {
            type: "text",
            required: true,
            maxLength: 60,
            description: "The name of the text, such as open-invoices.sql.",
          },
          text: {
            type: "text",
            required: true,
            maxLength: 20000,
            description: "The text, line by line, without any formatting.",
          },
        },
      },
    ],
  },
  changelog: [
    { version: "0.1.5", notes: "On a phone with much larger text, its buttons stay on the screen." },
    {
      version: "0.1.4",
      notes:
        "A line that is too long fades at the edge where it goes on. Before, it was cut off there. In a grid, it no longer makes its column wider.",
    },
    {
      version: "0.1.3",
      notes: "Where no line can be marked, the text is a stop for Tab, so that the arrows move it in every browser.",
    },
    {
      version: "0.1.2",
      notes: "What stands in it for screen readers only no longer makes the area around it scroll as well.",
    },
    {
      version: "0.1.1",
      notes:
        "With words for it in labels.search, people can search in the text. Every place is marked and counted, the buttons and Enter go from one to the next, and a line far away is brought into sight. The word that opens the list of files follows the corner of the theme, and is easier to reach with a finger.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

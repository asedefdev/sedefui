import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "file-list",
  title: "File List",
  kind: "component",
  group: "Display",
  version: "0.1.2",
  tier: "free",
  summary: "The documents of a record: which version counts, who added it, and which fields were read from it.",
  keywords: [
    "attachments",
    "documents",
    "document versions",
    "files",
    "file history",
    "extracted fields",
    "ocr",
    "linked files",
    "replace a file",
  ],
  useWhen: [
    "A record hangs on documents that come in new versions, such as an invoice and its contract.",
    "People ask where the value of a field comes from.",
  ],
  avoidWhen: [
    { when: "New files are added to a form.", use: "File Upload." },
    { when: "Things are only listed, without versions.", use: "Item List." },
    { when: "There are hundreds of documents to search and sort.", use: "Data Table." },
    { when: "Two versions of a text are compared.", use: "Difference." },
  ],
  parts: [
    {
      name: "FileList",
      description:
        "The documents, what was read from the chosen one, and its page made small. A dropped file goes to the app with onAdd, which checks it and adds it as the last version.",
    },
  ],
  variants: [
    {
      prop: "files[].read",
      value: "fields with a place on the page",
      meaning: "Point at a field, and its place on the page turns dark. It works the other way too.",
    },
    {
      prop: "files[].lines",
      value: "shares of the width",
      meaning: "How the page is drawn. Without it, all pages look alike.",
    },
    { prop: "files[].pending", value: "true", meaning: "It is being added or read. Nothing can be dropped on it." },
    { prop: "onAdd", value: "left out", meaning: "The documents are only read." },
    {
      prop: "onOpen",
      value: "a function",
      meaning: "A button shows the document itself, in the version that is chosen.",
    },
  ],
  accessibility: [
    "The arrow keys go from document to document. The button does what a drop does.",
    "The page is a picture of what the list says in words, so screen readers skip it.",
    "While an older version is shown, a sentence says that the fields are not read from it.",
    "A long name is cut in its middle, and its ending always stays.",
  ],
  examples: [
    {
      title: "The papers of an invoice",
      kind: "good",
      code: `import * as React from "react"
import { FileList, type FileListLabels, type ListedFile } from "@/components/ui/file-list"

const labels: FileListLabels = {
  version: (number) => \`Version \${number}\`, versions: "Version", read: (count) => (count ? \`\${count} fields\` : "nothing read"), readings: "Read from it",
  none: "No field takes its value from it.", old: (last) => \`The fields are read from version \${last}, not from this one.\`,
  hint: "Drop a file on a document to make it the new version.", drop: (number) => \`Let go to add version \${number}\`, add: "New version", open: "Open the document",
}

export function InvoiceFiles({ files, add, open }: { files: ListedFile[]; add: (id: string, file: File) => void; open: (id: string, version: number) => void }) {
  const [chosen, setChosen] = React.useState(files[0]?.id ?? "")
  return (
    <FileList
      label="Documents of INV-20902" files={files} value={chosen} onValueChange={setChosen} onAdd={add} accept=".pdf,image/*" onOpen={open}
      empty="No document yet." locale="en-GB" labels={labels}
    />
  )
}`,
    },
    {
      title: "A color for each kind of file",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { FileList, type FileListProps } from "@/components/ui/file-list"

export function InvoiceFiles(props: FileListProps) {
  return <FileList {...props} className="[&_button]:bg-[#fee2e2]" />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "button", "dropdown-menu", "rolling-number", "segmented-control"],
  lib: ["choice", "files", "plate", "rove", "time"],
  screen: {
    parts: [
      {
        name: "FileList",
        children: "none",
        events: ["open"],
        props: {
          label: {
            type: "text",
            required: true,
            maxLength: 80,
            description: "Whose documents they are, such as Documents of INV-20902.",
          },
          source: {
            type: "source",
            required: true,
            description: "The documents of a record. The app decides which ones the user may see.",
          },
        },
      },
    ],
  },
  changelog: [
    {
      version: "0.1.2",
      notes: "With very large text on a phone, the version and what was read stand under the name of the file.",
    },

    {
      version: "0.1.1",
      notes:
        "The word that can be another one follows the corner of the theme, has an edge in high contrast, and is easier to reach with a finger.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

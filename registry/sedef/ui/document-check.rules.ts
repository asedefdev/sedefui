import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "document-check",
  title: "Document Check",
  kind: "component",
  group: "Data",
  version: "0.1.1",
  tier: "pro",
  summary:
    "A document beside the values that an agent has read in it. Whoever chooses a value is taken to its place on the page, confirms it, corrects it, or shows another place.",
  keywords: [
    "document viewer",
    "pdf",
    "invoice",
    "ocr",
    "extraction",
    "scan",
    "receipt",
    "document ai",
    "bounding box",
    "verify values",
  ],
  useWhen: [
    "An agent has read values from an invoice, a contract or a form, and a person answers for them.",
    "A few of the values are uncertain, and people should see only those places.",
  ],
  avoidWhen: [
    { when: "A text has marks on the passages that an answer rests on.", use: "Sourced Answer." },
    { when: "The document is a table with many rows.", use: "Column Match, then Row Check." },
    { when: "People only read or download the document.", use: "A link that opens it." },
  ],
  parts: [
    {
      name: "DocumentCheck",
      description:
        "The pages on one side, the values on the other. Enter confirms a value and goes to the next one with a doubt. children stands under the values: the button that takes them. Keep it closed until every doubt is confirmed. On a narrow screen the page stays in view while the values scroll: give --document-top the height of whatever is fixed above it.",
    },
  ],
  variants: [
    {
      prop: "pages[].content",
      value: "an image",
      meaning:
        "A picture of the page on white. The component does not open PDF files: turn each page into a picture first, on the server or with a library of your choice.",
    },
    {
      prop: "pages[].words",
      value: "words with places",
      meaning:
        "What was read on the page. With it, a box that a person draws gives the value anew. Without it, onPlaceChange gives only the place.",
    },
    {
      prop: "fields[].place",
      value: "a box in parts of the page",
      meaning: "Where the value was read. A value that was worked out points to the line it comes from.",
    },
    {
      prop: "fields[].doubt",
      value: "text",
      meaning:
        "Two or three words on why a person should look, such as written by hand. Leave it out for what is certain.",
    },
  ],
  accessibility: [
    "Every value is a button with its title, its doubt, and whether it is confirmed. The arrow keys move through them while one is open.",
    "The words of an image cannot be read by a screen reader. Give each picture an alt text, and keep the values complete without it.",
    "A box can only be drawn with a mouse or a finger. The value can always be typed.",
    "The page moves with the wheel only while it is larger than its frame, and at its edge the site scrolls again.",
  ],
  examples: [
    {
      title: "An invoice",
      kind: "good",
      code: `import * as React from "react"
import { Blocked, BlockedReason } from "@/components/ui/blocked"
import { Button } from "@/components/ui/button"
import { DocumentCheck, type DocumentCheckLabels, type DocumentField, type DocumentPage } from "@/components/ui/document-check"

const labels: DocumentCheckLabels = {
  document: "The document", fields: "What was read", page: "Page", smaller: "Smaller", larger: "Larger", whole: "Whole page", right: "Right", checked: "checked by you", hint: "Wrong place? Draw a box on the page.", draw: "Show another place",
}
const pages: DocumentPage[] = [{ id: "1", ratio: 1.414, content: <img src="/invoices/318/1.png" alt="Page 1 of the invoice" /> }]
const read: DocumentField[] = [
  { id: "number", title: "Invoice number", value: "KA-2026-0318", place: { page: 0, left: 0.66, top: 0.21, width: 0.19, height: 0.02 } },
  { id: "order", title: "Our order", value: "4417", place: { page: 0, left: 0.2, top: 0.86, width: 0.1, height: 0.03 }, doubt: "written by hand" },
]

export function Invoice({ onSave }: { onSave: (fields: DocumentField[]) => void }) {
  const [fields, setFields] = React.useState(read)
  const [checked, setChecked] = React.useState<string[]>([])
  const change = (id: string, part: Partial<DocumentField>) => setFields(fields.map((one) => (one.id === id ? { ...one, ...part } : one)))
  return (
    <DocumentCheck pages={pages} fields={fields} checked={checked} onCheck={(id) => setChecked([...checked, id])} onValueChange={(id, value) => change(id, { value })} onPlaceChange={(id, place, text) => change(id, { place, ...(text && { value: text }) })} locale="en-GB" labels={labels}>
      <Blocked when={fields.some(({ id, doubt }) => doubt && !checked.includes(id))} render={<Button onClick={() => onSave(fields)}>Save</Button>}><BlockedReason>Look at the values marked first.</BlockedReason></Blocked>
    </DocumentCheck>
  )
}`,
    },
    {
      title: "A frame around the frame",
      kind: "bad",
      violates: "no-raw-values",
      code: `import { DocumentCheck, type DocumentCheckLabels, type DocumentField, type DocumentPage } from "@/components/ui/document-check"

export function Invoice({ pages, fields, labels }: { pages: DocumentPage[]; fields: DocumentField[]; labels: DocumentCheckLabels }) {
  return <DocumentCheck className="bg-[#525659] p-[18px]" pages={pages} fields={fields} checked={[]} onCheck={() => {}} onValueChange={() => {}} onPlaceChange={() => {}} locale="en-GB" labels={labels} />
}`,
    },
  ],
  checks: ["no-raw-values"],
  dependencies: ["cn"],
  registryDependencies: ["theme", "button", "rolling-number", "segmented-control"],
  screen: {
    unavailable:
      "It shows a document of the app. An agent hands over the values it has read with their places, and a person confirms them.",
  },
  changelog: [
    {
      version: "0.1.1",
      notes: "On a phone with much larger text, its buttons go on in a second line instead of reaching past the edge.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

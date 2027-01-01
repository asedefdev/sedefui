import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "page-sorter",
  title: "Page Sorter",
  kind: "component",
  group: "Data",
  version: "0.1.2",
  tier: "pro",
  summary:
    "The pages of a paper as small sheets. They are pulled into another order, turned and taken out, several at once, and a line between two of them begins a new document.",
  keywords: [
    "scan",
    "PDF pages",
    "split document",
    "merge documents",
    "thumbnails",
    "reorder pages",
    "rotate",
    "batch scan",
    "document separation",
  ],
  useWhen: [
    "Many pages went through a scanner in one go and are several papers.",
    "Somebody puts the pages of a document in order before it is filed or sent.",
  ],
  avoidWhen: [
    { when: "Rows of a list change places.", use: "Sort List." },
    { when: "Pictures are only looked at.", use: "Media View or Picture Cards." },
    { when: "Files are uploaded.", use: "File Upload, and this afterwards." },
    { when: "There are more than about 500 pages.", use: "One Page Sorter for each batch." },
  ],
  parts: [
    {
      name: "PageSorter",
      description:
        "The pages of a paper as small sheets. They are pulled into another order, turned and taken out, several at once, and a line between two of them begins a new document. The app gives the pictures and keeps the documents.",
    },
  ],
  variants: [
    {
      prop: "suggestion",
      value: "{ cuts, reason }",
      meaning: "Where an agent would split, and why. The lines stand there pale until somebody takes or leaves them.",
    },
    { prop: "documents", value: "isOut", meaning: "A page that is taken out stays where it was, and can be put back." },
  ],
  accessibility: [
    "Space chooses a page, and with Shift a press chooses all up to it. The arrow keys go from page to page.",
    "Enter lifts what is chosen, the arrow keys move it, also into another document, Enter puts it down, and Escape puts it back.",
    "Where it will go is said in words before it is let go.",
    "A line can be pulled between two pages. The same is done by choosing a page and pressing the button.",
    "Give every page a name that says what is on it. The picture is not read out.",
    "A finger scrolls over the pages, and pulls only those that are chosen.",
  ],
  examples: [
    {
      title: "Papers from the scanner",
      kind: "good",
      code: `import { PageSorter, type PageSorterLabels, type PageSuggestion, type SortedDocument } from "@/components/ui/page-sorter"

const labels: PageSorterLabels = {
  summary: (pages, documents) => \`\${pages} pages in \${documents} documents\`,
  hint: "Press pages to choose them, or pull one to another place.",
  empty: "Nothing was scanned yet.",
  where: (pages) => \`Where do \${pages} pages go?\`,
  goal: (pages, place, document) => \`\${pages} pages go to place \${place} in \${document}\`,
  cutGoal: (page) => \`A document begins with page \${page}\`,
  count: (pages) => \`\${pages} pages\`,
  page: (number, name) => \`\${number}, \${name}\`,
  out: "Taken out",
  chosen: (pages) => \`\${pages} chosen\`,
  turn: "Turn",
  takeOut: "Take out",
  putBack: "Put back",
  split: "New document",
  splitHint: "Pull it between two pages, or choose the page with which the new document begins.",
  join: (document) => \`Join with \${document}\`,
  unchoose: "Choose none",
  keys: "Space chooses a page. Enter lifts what is chosen, the arrow keys move it, and Enter puts it down.",
  accept: "Split like this",
  decline: "Leave it",
}

export function Scan({ documents, save, suggestion, answer }: { documents: SortedDocument[]; save: (documents: SortedDocument[]) => void; suggestion?: PageSuggestion; answer: (isTaken: boolean) => void }) {
  return (
    <PageSorter
      label="Scan of 12 January"
      documents={documents}
      onDocumentsChange={save}
      newDocument={(page) => ({ id: page.id, name: "New document" })}
      suggestion={suggestion}
      onSuggestionEnd={answer}
      locale="en-GB"
      labels={labels}
    />
  )
}`,
    },
    {
      title: "A raw button that turns all pages",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { PageSorter, type PageSorterProps } from "@/components/ui/page-sorter"

export function Scan({ turnAll, ...props }: PageSorterProps & { turnAll: () => void }) {
  return (
    <div>
      <button onClick={turnAll}>Turn all</button>
      <PageSorter {...props} />
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["button", "rolling-number", "theme", "unfold"],
  lib: ["carry", "pages", "plan", "pull"],
  screen: { unavailable: "The pages are pictures from the app. An agent proposes a split with suggestion." },
  changelog: [
    {
      version: "0.1.2",
      notes: "On a phone with much larger text, its buttons go on in a second line instead of reaching past the edge.",
    },
    { version: "0.1.1", notes: "Follows Unfold 0.1.1, which closes the gap beside the suggestion by itself." },
    { version: "0.1.0", notes: "First version." },
  ],
})

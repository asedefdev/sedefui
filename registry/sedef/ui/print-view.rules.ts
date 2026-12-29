import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "print-view",
  title: "Print View",
  kind: "component",
  group: "Display",
  version: "0.1.1",
  tier: "pro",
  summary:
    "A sheet of paper on the screen, in its real proportions. What must not be cut goes to the next page, heads are repeated, and the printer gives exactly this.",
  keywords: [
    "print",
    "print preview",
    "paper",
    "A4",
    "PDF",
    "page break",
    "invoice",
    "delivery note",
    "letter",
    "form",
    "page numbers",
  ],
  useWhen: [
    "An invoice, a delivery note or a report is made from data and goes on paper or into a PDF.",
    "Somebody wants to see before printing where the pages end.",
  ],
  avoidWhen: [
    { when: "A finished PDF or a picture is shown.", use: "Media View." },
    { when: "Somebody writes the text.", use: "Editor." },
    { when: "The pages of a scan are put in order.", use: "Page Sorter." },
    { when: "There are more than about 1,000 rows.", use: "A PDF made on the server." },
  ],
  parts: [
    {
      name: "PrintView",
      description:
        "A sheet of paper on the screen, in its real proportions. What must not be cut goes to the next page, heads are repeated, and the printer gives exactly this. Give every paragraph and every row of a table as a block of its own.",
    },
  ],
  variants: [
    { prop: "paper", value: "a4 | a5 | letter", meaning: "The size of the sheet, also for the printer." },
    { prop: "landscape", value: "true", meaning: "The sheet lies on its long side." },
    { prop: "blocks", value: "under", meaning: "A row under a head. The head stands above it again on every page." },
    { prop: "blocks", value: "withNext", meaning: "A heading that must not stand alone at the end of a page." },
    { prop: "foot", value: "undefined", meaning: "Only the number of the page stands below." },
  ],
  accessibility: [
    "Every sheet has its number as its name. Heads that are repeated are read out only once.",
    "The sheets are scrolled with the keys once they have the focus, and the page that is seen is read out.",
    "The sheet is white in the dark, too, because the paper is.",
    "When something is longer than the paper, it is said.",
    "The button that prints is a quiet one. What happens with the paper, such as sending it, is the main button of your page.",
    "Rows are blocks and no table, so say in the text what a number is where it is not clear without its column.",
  ],
  examples: [
    {
      title: "An invoice with its rows",
      kind: "good",
      code: `import { PrintView, type PrintViewLabels } from "@/components/ui/print-view"

const labels: PrintViewLabels = {
  page: (page, pages) => \`Page \${page} of \${pages}\`,
  size: "Size on the screen",
  fit: "Whole width",
  real: "Real size",
  print: "Print",
  tooLong: (page) => \`Something on page \${page} is longer than the paper and is cut off.\`,
}

export function Invoice({ rows, total }: { rows: { id: string; name: string; price: string }[]; total: string }) {
  return (
    <PrintView
      label="Invoice 4711"
      head={<p className="pb-8 font-medium">Nordwerk Metall</p>}
      heads={{ goods: <p className="flex justify-between py-2 text-muted-foreground"><span>What</span><span>Price</span></p> }}
      blocks={[
        { id: "title", withNext: true, content: <h2 className="pb-4 text-3xl font-medium">Invoice 4711</h2> },
        ...rows.map(({ id, name, price }) => ({
          id,
          under: "goods",
          content: <p className="flex justify-between py-2"><span>{name}</span><span>{price}</span></p>,
        })),
        { id: "total", content: <p className="pt-6 text-end text-lg font-medium">{total}</p> },
      ]}
      locale="en-GB"
      labels={labels}
    />
  )
}`,
    },
    {
      title: "A raw button that prints",
      kind: "bad",
      violates: "no-raw-element",
      code: `import { PrintView, type PrintViewProps } from "@/components/ui/print-view"

export function Invoice(props: PrintViewProps) {
  return (
    <div>
      <button onClick={() => window.print()}>Print</button>
      <PrintView {...props} />
    </div>
  )
}`,
    },
  ],
  checks: ["no-raw-element"],
  dependencies: ["cn"],
  registryDependencies: ["button", "rolling-number", "segmented-control", "theme"],
  lib: ["print", "use-size"],
  screen: { unavailable: "The paper is made by the app from its own data. An agent may link to it." },
  changelog: [
    {
      version: "0.1.1",
      notes: "What stands in it for screen readers only no longer makes the area around it scroll as well.",
    },
    { version: "0.1.0", notes: "First version." },
  ],
})

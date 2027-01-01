import { defineItem } from "@sedef/rules"

export default defineItem({
  name: "data-table",
  title: "Data Table",
  kind: "component",
  group: "Data",
  version: "0.2.1",
  tier: "free",
  summary:
    "A table to work in: sorts, pages, hides columns and drags them into order, and selects records, up to all that match.",
  keywords: [
    "data grid",
    "grid",
    "sortable table",
    "pagination",
    "bulk action",
    "select all",
    "column visibility",
    "saved view",
    "server-side table",
    "bulk actions",
  ],
  useWhen: [
    "People look through more records than fit on a screen.",
    "Something is done to many records at once.",
    "A way of looking at the records should be stored, shared by link, or set by an agent.",
  ],
  avoidWhen: [
    { when: "There are a few rows that only need to be read.", use: "Table." },
    {
      when: "People type into the cells.",
      use: "Paste Table for many short rows, a form for one record. Data Table does not edit.",
    },
    { when: "What happened and when matters most.", use: "Timeline." },
  ],
  parts: [
    {
      name: "DataTable",
      description:
        "The table, its pages and its states. The app keeps view, page and selection. Pass total when the server sorts and pages.",
    },
    { name: "DataTableToolbar", description: "Stands above the table and holds the app's own filter." },
    {
      name: "DataTableColumns",
      description:
        "Shows and hides columns and puts them in order by drag and drop. The handle of a column also works by click and by keyboard. Stands at the end of the toolbar.",
    },
    {
      name: "DataTableSelectionBar",
      description:
        "Says how many records are selected, offers all that match, and holds the buttons that act on them. Rises over the footer, stays in sight while the page scrolls, and is dark in both themes. With Shift, a click selects everything from the last one on. The keyboard reaches it from the head of the table, past the records.",
    },
  ],
  variants: [
    { prop: "state", value: "loading", meaning: "The first records are on their way. Shows placeholders." },
    { prop: "state", value: "refreshing", meaning: "New records are on their way. The old ones stay, faded." },
    { prop: "state", value: "ready", meaning: "The records are current." },
    { prop: "state", value: "error", meaning: "The records did not come. Pass onRetry." },
  ],
  accessibility: [
    "Name the table with aria-label. The first column must hold the name of the record, because it names the row's checkbox and link.",
    "Mark the first column alwaysShown.",
    "Pass every text in labels, in the user's language.",
    "recordLink makes the whole row clickable. Buttons and links in other cells still work.",
  ],
  examples: [
    {
      title: "Customers, sorted and paged by the server",
      kind: "good",
      code: `import { DataTable, type DataTableColumn, DataTableColumns, type DataTableLabels, DataTableSelectionBar, DataTableToolbar } from "@/components/ui/data-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { TableSelection, TableView } from "@/lib/table-view"

interface Customer { id: string; name: string; term: string; balance: number }
const money = new Intl.NumberFormat("en", { style: "currency", currency: "EUR" })
const columns: DataTableColumn<Customer>[] = [
  { id: "name", header: "Customer", cell: ({ name }) => name, sortBy: ({ name }) => name, alwaysShown: true },
  { id: "term", header: "Payment term", cell: ({ term }) => term },
  { id: "balance", header: "Balance", cell: ({ balance }) => money.format(balance), sortBy: ({ balance }) => balance, numeric: true },
]

interface Props {
  customers: Customer[]
  total: number
  state: "loading" | "refreshing" | "ready" | "error"
  view: TableView<string>
  setView: (view: TableView<string>) => void
  page: number
  setPage: (page: number) => void
  selection: TableSelection<string>
  setSelection: (selection: TableSelection<string>) => void
  labels: DataTableLabels
  load: () => void
  changeTerms: (selection: TableSelection<string>) => void
}

export function Customers({ customers, total, state, view, setView, page, setPage, selection, setSelection, labels, load, changeTerms }: Props) {
  return (
    <DataTable
      aria-label="Customers" columns={columns} records={customers} total={total} recordId={({ id }) => id} recordLink={({ id }) => <a href={\`/customers/\${id}\`} />}
      view={view} onViewChange={setView} page={page} onPageChange={setPage} selection={selection} onSelectionChange={setSelection}
      state={state} onRetry={load} empty="No customers yet. Import them or add the first one." noMatch="No customer matches. Try fewer words." labels={labels} locale="en"
    >
      <DataTableToolbar><Input type="search" aria-label="Find a customer" value={view.filter ?? ""} onChange={(event) => setView({ ...view, filter: event.target.value || null })} /></DataTableToolbar>
      <DataTableColumns />
      <DataTableSelectionBar><Button size="sm" onClick={() => changeTerms(selection)}>Change payment term</Button></DataTableSelectionBar>
    </DataTable>
  )
}`,
    },
    {
      title: "Deleting everything that is selected with one click",
      kind: "bad",
      violates: "confirm-destructive",
      code: `import { DataTableSelectionBar } from "@/components/ui/data-table"
import { Button } from "@/components/ui/button"

export function CustomerActions({ remove }: { remove: () => void }) {
  return (
    <DataTableSelectionBar>
      <Button size="sm" variant="destructive" onClick={remove}>Delete</Button>
    </DataTableSelectionBar>
  )
}`,
    },
  ],
  checks: ["confirm-destructive"],
  dependencies: ["@base-ui/react", "@tanstack/react-table", "cn"],
  registryDependencies: [
    "button",
    "checkbox",
    "pagination",
    "popover",
    "select",
    "skeleton",
    "table",
    "theme",
    "rolling-number",
  ],
  lib: ["column-widths", "reorder", "table-view"],
  screen: {
    parts: [
      {
        name: "DataTable",
        children: "none",
        events: ["open"],
        props: {
          source: {
            type: "source",
            required: true,
            description: "The records and their columns. The app decides which ones the user may see.",
          },
          columns: {
            type: "list",
            description: "The columns to show, in order. All of them when left out.",
            of: { id: { type: "text", required: true, description: "The id of a column." } },
          },
          pageSize: { type: "choice", options: ["25", "50", "100"], description: "How many records a page holds." },
        },
      },
    ],
  },
  changelog: [
    {
      version: "0.2.1",
      notes: "On a phone with much larger text, its buttons go on in a second line instead of reaching past the edge.",
    },
    { version: "0.2.0", notes: "Numbers roll to their new value, digit by digit." },
    { version: "0.1.0", notes: "First version." },
  ],
})

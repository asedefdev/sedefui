"use client"

import { SearchIcon } from "@/registry/sedef/lib/icons"
import * as React from "react"
import { readTableView, type TableSelection, type TableView } from "@/registry/sedef/lib/table-view"
import { Avatar, AvatarFallback } from "@/registry/sedef/ui/avatar"
import { Badge } from "@/registry/sedef/ui/badge"
import { Button } from "@/registry/sedef/ui/button"
import {
  DataTable,
  type DataTableColumn,
  DataTableColumns,
  type DataTableLabels,
  DataTableSelectionBar,
  DataTableToolbar,
} from "@/registry/sedef/ui/data-table"
import { Input } from "@/registry/sedef/ui/input"

interface Customer {
  id: string
  name: string
  city: string
  term: number
  state: "Open" | "Late" | "Paid"
  balance: number
  months: number[]
}
const places = ["İzmir", "Ankara", "Çanakkale", "Şanlıurfa", "Isparta", "Ordu"]
const firms = [
  "Ege Mermer",
  "Marmara Seramik",
  "Kapadokya Turizm",
  "Işıklar Nakliyat",
  "Çınar Mobilya",
  "Öztürk Gıda",
  "Şafak Tekstil",
  "Akdeniz Cam",
  "Toros Enerji",
  "Bosfor Lojistik",
  "Anadolu Kağıt",
  "Pera Mimarlık",
]
const kinds = ["A.Ş.", "Ltd.", "Holding", "Export", "Group", "Retail", "Partners"]
/** 84 customers, the same on every visit. */
const customers = Array.from({ length: 84 }, (_, index): Customer => ({
  id: `customer-${index + 1}`,
  name: `${firms[((index % 12) * 5 + Math.floor(index / 12) * 7) % 12]} ${kinds[Math.floor(index / 12)]}`,
  city: places[(index * 5 + Math.floor(index / 7)) % 6]!,
  term: [30, 45, 60][(index * 5 + Math.floor(index / 4)) % 3]!,
  state: (["Open", "Paid", "Late", "Open", "Paid"] as const)[(index * 3 + Math.floor(index / 5)) % 5]!,
  balance: ((index * 7919) % 47977) + 250,
  months: Array.from({ length: 10 }, (_, month) =>
    Math.round(
      60 * Math.sin(month * 0.8 + index * 1.7) + 30 * Math.sin(month * 1.9 + index) + ((index % 5) - 1.5) * month * 10,
    ),
  ),
}))
const money = new Intl.NumberFormat("en", { style: "currency", currency: "EUR", maximumFractionDigits: 0 })
const tones = [
  "bg-category-1 text-category-1-surface",
  "bg-category-2 text-category-2-surface",
  "bg-category-3 text-category-3-surface",
  "bg-category-4 text-category-4-surface",
  "bg-category-5 text-category-5-surface",
  "bg-category-6 text-category-6-surface",
]
const states = { Open: "secondary", Late: "warning", Paid: "success" } as const

function Name({ name }: { name: string }) {
  const [first, second, ...rest] = name.split(" ")
  return (
    <span className="flex items-center gap-2.5">
      <Avatar size="sm" className="size-[min(calc(var(--mark-size)+0.625rem),calc(var(--row-height)-0.25rem))]">
        <AvatarFallback className={tones[firms.indexOf(`${first} ${second}`) % 6]}>
          {first![0]}
          {second![0]}
        </AvatarFallback>
      </Avatar>
      <span>
        {first} {second} <span className="font-normal text-muted-foreground">{rest.join(" ")}</span>
      </span>
    </span>
  )
}

/** What a customer bought in the last ten months, one bar for each. The last one stands out. */
function Trend({ months }: { months: number[] }) {
  const [low, high] = [Math.min(...months), Math.max(...months)]
  return (
    <svg
      viewBox="0 0 78 20"
      className="h-5 w-19.5"
      role="img"
      aria-label={months.at(-1)! >= months[0]! ? "Rising" : "Falling"}
    >
      {months.map((value, month) => {
        const height = 4 + ((value - low) / (high - low || 1)) * 16
        return (
          <rect
            key={month}
            x={month * 8}
            y={20 - height}
            width="6"
            height={height}
            rx="1.5"
            className={month === months.length - 1 ? "fill-brand" : "fill-foreground/12"}
          />
        )
      })}
    </svg>
  )
}

const columns: DataTableColumn<Customer>[] = [
  {
    id: "name",
    header: "Customer",
    cell: ({ name }) => <Name name={name} />,
    sortBy: ({ name }) => name,
    alwaysShown: true,
  },
  { id: "city", header: "City", cell: ({ city }) => city, sortBy: ({ city }) => city },
  { id: "status", header: "Invoices", cell: ({ state }) => <Badge variant={states[state]}>{state}</Badge> },
  { id: "trend", header: "Sales", cell: ({ months }) => <Trend months={months} /> },
  { id: "term", header: "Term", cell: ({ term }) => `${term} days`, sortBy: ({ term }) => term, numeric: true },
  {
    id: "balance",
    header: "Balance",
    cell: ({ balance }) => money.format(balance),
    sortBy: ({ balance }) => balance,
    numeric: true,
  },
]
const labels: DataTableLabels = {
  columns: "Columns",
  move: (column) => `Move ${column}`,
  moveHelp: "Press Enter to pick it up, the arrow keys to move it, Enter to put it down. Escape puts it back.",
  moved: (column, position, count) => `${column} is now ${position} of ${count}`,
  select: "Select",
  selectPage: "Select this page",
  selected: (count) => `${count} selected`,
  selectAll: (count) => `Select all ${count}`,
  clear: "Clear selection",
  pageSize: "Rows per page",
  range: (from, to, total) => `${from}–${to} of ${total}`,
  pages: "Pages of customers",
  previous: "Previous page",
  next: "Next page",
  loading: "Loading customers",
  error: "The customers could not be loaded.",
  retry: "Try again",
}
const start = readTableView<string>(
  { version: 1, pageSize: 10, sorting: [{ column: "balance", direction: "desc" }] },
  columns.map(({ id }) => id),
)

export function DataTableExample({ pageSize = 10 }: { pageSize?: 10 | 25 }) {
  const [view, setView] = React.useState<TableView<string>>({ ...start, pageSize })
  const [page, setPage] = React.useState(1)
  const [selection, setSelection] = React.useState<TableSelection<string>>({ kind: "records", ids: [] })
  const words = (view.filter ?? "").toLocaleLowerCase("tr")
  const found = React.useMemo(
    () => customers.filter(({ name, city }) => `${name} ${city}`.toLocaleLowerCase("tr").includes(words)),
    [words],
  )

  return (
    <div className="w-full min-w-0">
      <DataTable
        aria-label="Customers"
        columns={columns}
        records={found}
        recordId={({ id }) => id}
        view={view}
        onViewChange={setView}
        page={page}
        onPageChange={setPage}
        selection={selection}
        onSelectionChange={setSelection}
        empty="No customers yet."
        noMatch="No customer matches. Try fewer words."
        labels={labels}
        locale="en"
      >
        <DataTableToolbar>
          <SearchIcon aria-hidden className="pointer-events-none z-1 -me-9 ms-2.5 size-4 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Find a customer"
            placeholder="Find a customer"
            className="w-0 grow ps-9 sm:max-w-64"
            value={view.filter ?? ""}
            onChange={(event) => setView({ ...view, filter: event.target.value || null })}
          />
        </DataTableToolbar>
        <DataTableColumns />
        <DataTableSelectionBar>
          <Button size="sm" onClick={() => setSelection({ kind: "records", ids: [] })}>
            Change payment term
          </Button>
        </DataTableSelectionBar>
      </DataTable>
    </div>
  )
}

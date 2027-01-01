"use client"

import * as React from "react"
import { useRender } from "@base-ui/react/use-render"
import {
  columnOrderingFeature,
  columnVisibilityFeature,
  createPaginatedRowModel,
  createSortedRowModel,
  type RowData,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
} from "@tanstack/react-table"
import { cn } from "cn"
import { createPortal } from "react-dom"

import { glass } from "@/registry/sedef/lib/glass"
import {
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ColumnsIcon,
  GripIcon,
  RotateCcwIcon,
  XIcon,
} from "@/registry/sedef/lib/icons"
import { useColumnWidths } from "@/registry/sedef/lib/column-widths"
import { smoothHeight, smoothText } from "@/registry/sedef/lib/motion"
import { useReorder } from "@/registry/sedef/lib/reorder"
import {
  countSelected,
  filterKey,
  isSelected,
  keepSelection,
  pageSizes,
  readTableView,
  selectRecords,
  type TableSelection,
  type TableView,
} from "@/registry/sedef/lib/table-view"
import { Button } from "@/registry/sedef/ui/button"
import { Checkbox } from "@/registry/sedef/ui/checkbox"
import { Pagination, PaginationContent, PaginationItem } from "@/registry/sedef/ui/pagination"
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/registry/sedef/ui/popover"
import { RollingNumber } from "@/registry/sedef/ui/rolling-number"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/sedef/ui/select"
import { Skeleton } from "@/registry/sedef/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/registry/sedef/ui/table"

/** A column, and how it shows and sorts a record. */
interface DataTableColumn<R> {
  id: string
  header: string
  cell: (record: R) => React.ReactNode
  /** The value to sort by. Without it, the column cannot be sorted. Records without a value come last. */
  sortBy?: (record: R) => string | number | Date | null
  /** Aligns to the end, with digits of equal width. */
  numeric?: boolean
  /** Cannot be hidden, such as the name of the record. */
  alwaysShown?: boolean
}

/** Every text of the table. Numbers come written in the given locale. */
interface DataTableLabels {
  columns: string
  /** Names the handle that a column is dragged by. */
  move: (column: string) => string
  /** How the handle works without dragging: Enter picks the column up, the arrow keys move it, Enter puts it down, Escape puts it back. */
  moveHelp: string
  /** Tells screen readers where a moved column is now. */
  moved: (column: string, position: string, count: string) => string
  /** Comes before the first cell of a record, to name its checkbox. */
  select: string
  selectPage: string
  selected: (count: string) => string
  /** Offered once the page is selected. Selects what other pages hold, too. */
  selectAll: (count: string) => string
  clear: string
  pageSize: string
  range: (from: string, to: string, total: string) => string
  pages: string
  previous: string
  next: string
  loading: string
  error: string
  retry: string
}

interface DataTableProps<R, F = unknown> {
  columns: DataTableColumn<R>[]
  /** Every record that matches the filter, or with total only those of this page. */
  records: R[]
  recordId: (record: R) => string
  /** A link to the record, without text. The first cell becomes its text, and the whole row can be clicked. */
  recordLink?: (record: R) => React.ReactElement
  /** Sorting, columns, page size and filter. Read stored ones with readTableView. */
  view: TableView<F>
  onViewChange: (view: TableView<F>) => void
  /** Starts at 1. */
  page: number
  onPageChange: (page: number) => void
  /** How many records match. With it, the app sorts and pages, usually on its server. */
  total?: number
  selection?: TableSelection<F>
  onSelectionChange?: (selection: TableSelection<F>) => void
  state?: "loading" | "refreshing" | "ready" | "error"
  onRetry?: () => void
  /** Shown when there are no records and no filter. */
  empty: React.ReactNode
  /** Shown when nothing matches the filter. */
  noMatch: React.ReactNode
  labels: DataTableLabels
  locale: string
  "aria-label": string
  className?: string
  /** DataTableToolbar, DataTableColumns and DataTableSelectionBar. */
  children?: React.ReactNode
}

const features = tableFeatures({
  columnOrderingFeature,
  columnVisibilityFeature,
  rowSortingFeature,
  rowPaginationFeature,
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
})

interface Shared {
  columns: DataTableColumn<never>[]
  view: TableView
  setView: (view: TableView) => void
  selected: number
  total: number
  /** Selects everything that matches. Only there when it would add something. */
  selectAll: (() => void) | undefined
  clear: () => void
  labels: DataTableLabels
  number: Intl.NumberFormat
  /** Where the selection bar comes in: over the footer. */
  dock: HTMLElement | null
}
const Shared = React.createContext<Shared | null>(null)
function useShared() {
  const shared = React.useContext(Shared)
  if (!shared) throw new Error("The parts of DataTable must be inside it.")
  return shared
}

/** Takes the place of the other column. Hidden ones between them stay where they are. */
function moveColumn<F>(view: TableView<F>, id: string, target: string): TableView<F> {
  const columns = [...view.columns]
  const [from, to] = [id, target].map((one) => columns.findIndex((column) => column.id === one)) as [number, number]
  columns.splice(to, 0, ...columns.splice(from, 1))
  return { ...view, columns }
}

/** The height that a full page has, so that a shorter last page does not move what is below. */
const fullPage = (rows: number) => `calc(var(--row-height) * ${rows} + var(--control-height))`

const headCell =
  "h-(--control-height)! text-xs select-none not-data-dragging:bg-transparent! data-dragging:relative data-dragging:z-1 data-dragging:rounded-t-lg! data-dragging:bg-accent! data-dragging:text-foreground transition-colors duration-200 motion-reduce:transition-none"
const rowCell =
  "text-muted-foreground transition-[background-color,border-radius,color] duration-200 data-dragging:relative data-dragging:z-1 data-dragging:rounded-none! data-dragging:bg-accent! data-key:font-medium data-key:text-foreground motion-reduce:transition-none"
/** The samples of a column: its longest values among all records at hand. */
const samples = 3
/** How long a value will be when it is written, roughly. */
const lengthOf = (value: unknown) =>
  typeof value === "number"
    ? Math.abs(Math.trunc(value)).toString().length + (value < 0 ? 1 : 0)
    : typeof value === "string"
      ? value.length
      : 0
/** The column with the checkboxes. In the tight densities it is a little wider than its box, so that nobody sorts who wanted to select. */
const boxWidth = "(var(--control-padding) + max(var(--mark-size), 1.125rem))"

/** The boxes of the records come up when they are wanted: under the pointer, with the keyboard, by touch, and once one is chosen. */
const rowBox =
  "opacity-0 transition duration-200 group-hover/row:opacity-100 group-has-focus-visible/row:opacity-100 data-checked:opacity-100 in-data-choosing:opacity-100 pointer-coarse:opacity-100 contrast-more:opacity-100 motion-reduce:transition-none"

/** The columns in the words of TanStack Table. Dates are sorted as numbers, and words as the language orders them. */
function sortable<R extends RowData>(columns: DataTableColumn<R>[], locale: string) {
  const { compare } = new Intl.Collator(locale, { numeric: true })
  return columns.map(({ id, sortBy }) => ({
    id,
    enableSorting: sortBy !== undefined,
    accessorFn: (record: R) => {
      const value = sortBy?.(record)
      const plain = value instanceof Date ? value.getTime() : value
      return plain === null || Number.isNaN(plain) ? undefined : plain
    },
    sortUndefined: "last" as const,
    sortFn: (a: { getValue: (id: string) => unknown }, b: { getValue: (id: string) => unknown }, column: string) => {
      const [one, other] = [a.getValue(column), b.getValue(column)]
      return typeof one === "number" && typeof other === "number" ? one - other : compare(String(one), String(other))
    },
  }))
}

/** The records with the longest values of each column. They are drawn once without being seen, to find out how wide it has to be. */
function longestIn<R extends RowData>(columns: DataTableColumn<R>[], records: R[]) {
  return Object.fromEntries(
    columns.flatMap(({ id, sortBy }) => {
      if (!sortBy) return []
      const top: { record: R; length: number }[] = []
      for (const record of records) {
        const length = lengthOf(sortBy(record))
        if (top.length === samples && length <= top.at(-1)!.length) continue
        top.push({ record, length })
        top.sort((a, b) => b.length - a.length)
        top.length = Math.min(top.length, samples)
      }
      return [[id, top]]
    }),
  )
}

/** The table, its pages and its states. The app keeps view, page and selection. Pass total when the server sorts and pages. */
function DataTable<R extends RowData, F = unknown>({
  columns,
  records,
  recordId,
  recordLink,
  view: given,
  onViewChange,
  page,
  onPageChange,
  total,
  selection,
  onSelectionChange,
  state = "ready",
  onRetry,
  empty,
  noMatch,
  labels,
  locale,
  "aria-label": label,
  className,
  children,
}: DataTableProps<R, F>) {
  const root = React.useRef<HTMLDivElement>(null)
  const pageBox = React.useRef<HTMLElement>(null)
  const [dock, setDock] = React.useState<HTMLElement | null>(null)
  /** The record that was selected last. With Shift, everything from there on follows. */
  const anchor = React.useRef<string>(undefined)
  const id = React.useId()
  const number = React.useMemo(() => new Intl.NumberFormat(locale), [locale])
  const view = readTableView<F>(
    given,
    columns.map((column) => column.id),
  )
  const byId = new Map(columns.map((column) => [column.id, column]))
  const isServer = total !== undefined
  const count = total ?? records.length
  const pages = Math.max(Math.ceil(count / view.pageSize), 1)
  // A page from an address can be anything, also no number at all.
  const asked = Math.max(Math.trunc(page) || 1, 1)
  const shown = state === "loading" ? asked : Math.min(asked, pages)
  const isKnown = state === "ready"

  const definitions = React.useMemo(() => sortable(columns, locale), [columns, locale])
  const table = useTable({
    features,
    columns: definitions,
    data: records,
    getRowId: recordId,
    state: {
      sorting: view.sorting.map(({ column, direction }) => ({ id: column, desc: direction === "desc" })),
      pagination: { pageIndex: shown - 1, pageSize: view.pageSize },
      columnOrder: view.columns.map((column) => column.id),
      columnVisibility: Object.fromEntries(
        view.columns.map(({ id, hidden }) => [id, !hidden || byId.get(id)!.alwaysShown === true]),
      ),
    },
    manualSorting: isServer,
    manualPagination: isServer,
    rowCount: count,
    autoResetPageIndex: false,
  })
  const visible = table.getVisibleLeafColumns().map((column) => byId.get(column.id)!)
  const rows = state === "loading" || state === "error" ? [] : table.getRowModel().rows
  const ids = rows.map((row) => row.id)
  const shownIds = visible.map((column) => column.id)
  const longest = React.useMemo(() => (isServer ? {} : longestIn(columns, records)), [columns, records, isServer])
  const sizes = useColumnWidths({
    root,
    ids: shownIds,
    isReady: rows.length > 0,
    content: [records, columns, shown, state, filterKey([view.sorting, view.pageSize])],
    lengths: Object.fromEntries(shownIds.map((id) => [id, longest[id]?.[0]?.length ?? 0])),
  })
  const rest = selection ? boxWidth : "0px"
  const reorder = useReorder({
    ids: shownIds,
    axis: "x",
    layout: sizes.key,
    parts: (id) => [...(root.current?.querySelectorAll<HTMLElement>(`[data-column="${CSS.escape(id)}"]`) ?? [])],
    onMove: (id, target) => setView(moveColumn(view, id, target)),
  })

  // The filter and the view may also be changed from outside, by the app or by an agent.
  const viewKey = filterKey({ sorting: view.sorting, pageSize: view.pageSize, filter: view.filter })
  const last = React.useRef({ viewKey, page })
  const kept = selection && keepSelection(selection, view)
  React.useEffect(() => {
    const before = last.current
    last.current = { viewKey, page }
    // When the page changed together with the view, as with the back button, it was meant for this view.
    if (before.viewKey !== viewKey && Object.is(before.page, page)) {
      if (page !== 1) onPageChange(1)
    } else if (isKnown && page !== shown) onPageChange(shown)
    if (kept && kept !== selection) onSelectionChange?.(kept)
  })

  const setView = (next: TableView<F>) => {
    reorder.remember()
    onViewChange(next)
    if (page !== 1 && filterKey([next.sorting, next.pageSize]) !== filterKey([view.sorting, view.pageSize]))
      onPageChange(1)
  }
  const sort = (column: string) => {
    const now = view.sorting.find((one) => one.column === column)?.direction
    setView({ ...view, sorting: now === "desc" ? [] : [{ column, direction: now === "asc" ? "desc" : "asc" }] })
  }

  const choose = (id: string, selected: boolean, event: Event) => {
    const [from, to] = [ids.indexOf(anchor.current ?? id), ids.indexOf(id)].sort((a, b) => a - b) as [number, number]
    const isRange = "shiftKey" in event && event.shiftKey === true && from >= 0
    anchor.current = id
    onSelectionChange?.(selectRecords(kept!, isRange ? ids.slice(from, to + 1) : [id], selected))
  }

  const chosen = kept ? ids.filter((one) => isSelected(kept, one)).length : 0
  const isPageChosen = ids.length > 0 && chosen === ids.length
  const selected = kept ? countSelected(kept, count) : 0
  const shared: Shared = {
    columns,
    view,
    setView: (next) => setView(next as TableView<F>),
    selected,
    total: count,
    labels,
    number,
    dock,
    // While refreshing, the number still belongs to the old filter.
    selectAll:
      kept && isKnown && isPageChosen && selected < count
        ? () => onSelectionChange?.({ kind: "matching", filter: view.filter, except: [] })
        : undefined,
    clear: () => {
      onSelectionChange?.({ kind: "records", ids: [] })
      pageBox.current?.focus()
    },
  }
  const from = (shown - 1) * view.pageSize + 1
  const isBare = rows.length === 0 && state !== "loading"

  return (
    <Shared.Provider value={shared}>
      <div
        ref={root}
        data-slot="data-table"
        data-choosing={selected > 0 ? "" : undefined}
        tabIndex={-1}
        className={cn(
          "@container/table w-full min-w-0 rounded-2xl bg-card p-2 text-card-foreground shadow-raised outline-hidden",
          className,
        )}
      >
        {children && (
          <div className="relative flex min-w-0 items-start gap-(--space-item) p-[calc(var(--space-item)-0.125rem)]">
            {children}
          </div>
        )}
        <span id={`${id}-select`} hidden>
          {labels.select}
        </span>
        <div style={{ minHeight: pages > 1 ? fullPage(view.pageSize) : undefined }} className="relative isolate -mb-48">
          <Table
            reorder="fade"
            style={sizes.tableStyle(rest)}
            aria-label={label}
            aria-busy={state === "loading" || state === "refreshing" || undefined}
            aria-rowcount={state === "loading" ? undefined : count + 1}
          >
            <TableHeader>
              <TableRow aria-rowindex={1}>
                {kept && (
                  <TableHead className={cn(headCell, "w-0 pe-0")} style={{ width: `calc${boxWidth}` }}>
                    <Checkbox
                      ref={pageBox}
                      aria-label={labels.selectPage}
                      checked={isPageChosen}
                      indeterminate={chosen > 0 && !isPageChosen}
                      disabled={ids.length === 0}
                      onCheckedChange={(checked) => onSelectionChange?.(selectRecords(kept, ids, checked))}
                    />
                  </TableHead>
                )}
                {visible.map((column) => {
                  const place = view.sorting.findIndex((one) => one.column === column.id)
                  const direction = view.sorting[place]?.direction
                  return (
                    <TableHead
                      key={column.id}
                      data-column={column.id}
                      numeric={column.numeric}
                      className={headCell}
                      style={sizes.headStyle(column.id, rest)}
                      // By touch, the same movement scrolls the table. There the columns are dragged in the list of DataTableColumns.
                      onPointerDown={(event) => {
                        if (event.pointerType !== "touch" && visible.length > 1) reorder.start(event, column.id)
                      }}
                      aria-sort={place === 0 ? (direction === "asc" ? "ascending" : "descending") : undefined}
                    >
                      {column.sortBy ? (
                        <SortButton direction={direction} numeric={column.numeric} onClick={() => sort(column.id)}>
                          {column.header}
                        </SortButton>
                      ) : (
                        column.header
                      )}
                    </TableHead>
                  )
                })}
              </TableRow>
            </TableHeader>
            <TableBody
              data-refreshing={state === "refreshing" ? "" : undefined}
              className="transition-opacity duration-200 data-refreshing:opacity-60 motion-reduce:transition-none"
            >
              {state === "loading" && (
                <LoadingRows count={view.pageSize} columns={visible} hasBox={kept !== undefined} />
              )}
              {rows.map((row, index) => {
                const cells = row.getVisibleCells()
                return (
                  <TableRow
                    key={row.id}
                    aria-rowindex={from + index + 1}
                    selected={kept && isSelected(kept, row.id)}
                    className={
                      recordLink &&
                      "relative [&_:is(a,button,[role=checkbox],[role=switch],input)]:relative [&_:is(a,button,[role=checkbox],[role=switch],input)]:z-1"
                    }
                  >
                    {kept && (
                      <TableCell className={cn(rowCell, "w-0 pe-0")}>
                        <Checkbox
                          checked={isSelected(kept, row.id)}
                          onCheckedChange={(checked, { event }) => choose(row.id, checked, event)}
                          aria-labelledby={`${id}-select ${id}-${row.id}`}
                          className={rowBox}
                        />
                      </TableCell>
                    )}
                    {cells.map((cell, place) => {
                      const column = byId.get(cell.column.id)!
                      const content = column.cell(row.original)
                      return (
                        <TableCell
                          key={column.id}
                          id={place === 0 ? `${id}-${row.id}` : undefined}
                          data-column={column.id}
                          numeric={column.numeric}
                          data-key={place === 0 || column.id === view.sorting[0]?.column ? "" : undefined}
                          className={rowCell}
                        >
                          {place === 0 && recordLink ? (
                            <RecordLink render={recordLink(row.original)}>{content}</RecordLink>
                          ) : (
                            content
                          )}
                        </TableCell>
                      )
                    })}
                  </TableRow>
                )
              })}
            </TableBody>
            {sizes.isSampling && (
              <tbody aria-hidden="true">
                {Array.from({ length: samples }, (_, index) => (
                  <TableRow key={index}>
                    {kept && <TableCell className={rowCell} />}
                    {visible.map((column) => {
                      const sample = longest[column.id]?.[index]
                      return (
                        <TableCell key={column.id} numeric={column.numeric} data-key="" className={rowCell}>
                          {sample && column.cell(sample.record)}
                        </TableCell>
                      )
                    })}
                  </TableRow>
                ))}
              </tbody>
            )}
          </Table>
          {isBare && (
            <TableMessage
              key={state === "error" ? "error" : view.filter === null ? "empty" : "no-match"}
              isError={state === "error"}
              isWhole={view.filter === null}
              labels={labels}
              onRetry={
                onRetry &&
                (() => {
                  root.current?.focus()
                  onRetry()
                })
              }
              empty={empty}
              noMatch={noMatch}
            />
          )}
        </div>
        <TableFoot
          id={id}
          labels={labels}
          number={number}
          page={shown}
          pages={pages}
          onPageChange={onPageChange}
          pageSize={view.pageSize}
          onPageSizeChange={(pageSize) => setView({ ...view, pageSize })}
          from={from}
          rows={rows.length}
          count={count}
          isLoading={state === "loading"}
          isChoosing={selected > 0}
          dockRef={setDock}
        />
        <p role="status" className="sr-only">
          {state === "loading" || state === "refreshing" ? labels.loading : state === "error" ? labels.error : ""}
        </p>
      </div>
    </Shared.Provider>
  )
}

/** Holds the place of the records until they are there. */
function LoadingRows<R extends RowData>({
  count,
  columns,
  hasBox,
}: {
  count: number
  columns: DataTableColumn<R>[]
  hasBox: boolean
}) {
  return Array.from({ length: count }, (_, index) => (
    <TableRow key={`loading-${index}`} aria-hidden="true">
      {hasBox && (
        <TableCell className={cn(rowCell, "w-0 pe-0")}>
          <Skeleton className="size-(--mark-size) rounded-sm" />
        </TableCell>
      )}
      {columns.map((column) => (
        <TableCell key={column.id} data-column={column.id} numeric={column.numeric} className={rowCell}>
          <Skeleton className="inline-block h-3.5 w-20 max-w-full align-middle" />
        </TableCell>
      ))}
    </TableRow>
  ))
}

/** Says why there are no records: something went wrong, there are none yet, or none fit the filter. */
function TableMessage({
  isError,
  isWhole,
  labels,
  onRetry,
  empty,
  noMatch,
}: {
  isError: boolean
  /** Nothing is filtered. */
  isWhole: boolean
  labels: DataTableLabels
  onRetry?: () => void
  empty: React.ReactNode
  noMatch: React.ReactNode
}) {
  return (
    <div
      data-slot="data-table-message"
      className="flex animate-in flex-col items-center justify-center gap-3 px-6 py-12 text-center text-sm text-muted-foreground duration-200 fade-in-0 motion-reduce:animate-none"
    >
      {isError ? (
        <>
          <p className="text-foreground">{labels.error}</p>
          {onRetry && (
            <Button variant="outline" onClick={onRetry}>
              <RotateCcwIcon />
              {labels.retry}
            </Button>
          )}
        </>
      ) : isWhole ? (
        empty
      ) : (
        noMatch
      )}
    </div>
  )
}

interface TableFootProps {
  /** Begins the ids of its parts. */
  id: string
  labels: DataTableLabels
  number: Intl.NumberFormat
  page: number
  pages: number
  onPageChange: (page: number) => void
  pageSize: TableView["pageSize"]
  onPageSizeChange: (size: TableView["pageSize"]) => void
  /** The number of the first record on the page, and how many there are on it and in all. */
  from: number
  rows: number
  count: number
  isLoading: boolean
  /** Records are selected, so what can be done with them takes the place of the numbers. */
  isChoosing: boolean
  /** Where the bar for selected records goes. */
  dockRef: React.Ref<HTMLDivElement>
}

/** Which records are seen, how many at once, and the way to the others. Its margin keeps it from rising over the names of the columns when only the top of the table is in sight. */
function TableFoot({
  id,
  labels,
  number,
  page,
  pages,
  onPageChange,
  pageSize,
  onPageSizeChange,
  from,
  rows,
  count,
  isLoading,
  isChoosing,
  dockRef,
}: TableFootProps) {
  const turn = (to: number, name: string, icon: React.ReactNode) => (
    <PaginationItem>
      <Button
        variant="ghost"
        size="icon"
        aria-label={name}
        disabled={isLoading || to < 1 || to > pages}
        focusableWhenDisabled
        onClick={() => onPageChange(to)}
      >
        {icon}
      </Button>
    </PaginationItem>
  )
  return (
    <div
      ref={glass}
      data-slot="data-table-footer"
      className="veil sticky bottom-0 z-2 mt-[calc(var(--spacing)*49.5)] -mb-2 flex flex-col gap-x-3 gap-y-1 rounded-b-2xl [--veil:var(--card)] pb-2 text-sm text-muted-foreground @2xl/table:flex-row"
    >
      <div className="grid min-w-0 grow grid-cols-[minmax(0,1fr)] items-center">
        <div
          inert={isChoosing}
          data-hidden={isChoosing ? "" : undefined}
          className="col-start-1 row-start-1 flex min-h-[calc(var(--control-height)+0.75rem)] min-w-0 flex-wrap items-center justify-between gap-x-4 px-(--control-padding) transition duration-200 data-hidden:translate-y-1 data-hidden:opacity-0 motion-reduce:transition-none"
        >
          <p ref={smoothText} className="shrink-0 whitespace-nowrap tabular-nums">
            {rows > 0 && labels.range(number.format(from), number.format(from + rows - 1), number.format(count))}
          </p>
          <div className="flex items-center gap-2">
            <span id={`${id}-size`} className="sr-only @sm/table:not-sr-only">
              {labels.pageSize}
            </span>
            <Select
              items={pageSizes.map((size) => ({ value: size, label: number.format(size) }))}
              value={pageSize}
              onValueChange={(size) => {
                if (size) onPageSizeChange(size)
              }}
            >
              <SelectTrigger aria-labelledby={`${id}-size`} className="w-auto max-w-full shrink-0 tabular-nums">
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                {pageSizes.map((size) => (
                  <SelectItem key={size} value={size}>
                    {number.format(size)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div ref={dockRef} className="pointer-events-none col-start-1 row-start-1 min-w-0" />
      </div>
      <Pagination aria-label={labels.pages} className="me-1.5 self-end @2xl/table:self-center">
        <PaginationContent>
          {turn(page - 1, labels.previous, <ChevronLeftIcon className="rtl:rotate-180" />)}
          <PaginationItem className="min-w-12 text-center text-xs font-medium">
            <RollingNumber>
              {number.format(page)} / {number.format(pages)}
            </RollingNumber>
          </PaginationItem>
          {turn(page + 1, labels.next, <ChevronRightIcon className="rtl:rotate-180" />)}
        </PaginationContent>
      </Pagination>
    </div>
  )
}

const arrow =
  "col-start-1 row-start-1 size-[calc(var(--icon-size)*0.75)] opacity-0 transition-opacity duration-200 motion-reduce:transition-none"

function SortButton({
  direction,
  numeric,
  children,
  ...props
}: React.ComponentProps<"button"> & { direction: "asc" | "desc" | undefined; numeric?: boolean }) {
  return (
    <button
      type="button"
      data-direction={direction}
      className={cn(
        "group/sort -mx-1.5 inline-flex h-(--control-height-xs) items-center gap-1 rounded-md px-1.5 transition duration-200 outline-hidden hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-direction:text-foreground motion-reduce:transition-none",
        numeric && "flex-row-reverse",
      )}
      {...props}
    >
      {children}
      <span aria-hidden="true" className="grid">
        <ArrowUpDownIcon
          className={cn(
            arrow,
            !direction && "group-hover/sort:opacity-60 group-focus-visible/sort:opacity-60 pointer-coarse:opacity-60",
          )}
        />
        <ArrowUpIcon className={cn(arrow, direction === "asc" && "opacity-100")} />
        <ArrowDownIcon className={cn(arrow, direction === "desc" && "opacity-100")} />
      </span>
    </button>
  )
}

/** Covers its row, so that a click anywhere opens the record. */
function RecordLink({ render, children }: { render: React.ReactElement; children: React.ReactNode }) {
  return useRender({
    render,
    props: {
      children,
      className:
        "static! rounded-md font-medium outline-hidden after:absolute after:inset-0 after:rounded-md after:transition focus-visible:after:ring-3 focus-visible:after:ring-ring/50 focus-visible:after:ring-inset motion-reduce:after:transition-none",
    },
  })
}

/** Stands above the table and holds the app's own filter. */
function DataTableToolbar({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="data-table-toolbar"
      className={cn("flex min-w-0 grow flex-wrap items-center gap-2", className)}
      {...props}
    />
  )
}

/**
 * Shows how many records are selected, and holds what can be done with them. A dark bar that rises over the footer.
 * It stays in sight while a long page scrolls, and nothing moves when it appears.
 */
function DataTableSelectionBar({ className, children, ...props }: React.ComponentProps<"div">) {
  const { selected, total, selectAll, clear, labels, number, dock } = useShared()
  const bar = React.useRef<HTMLDivElement>(null)
  const setBar = React.useCallback((element: HTMLDivElement | null) => {
    bar.current = element
    return glass(element)
  }, [])
  const rising =
    dock &&
    createPortal(
      // Dark comes from outside the bar, so that the bar can change a color of it.
      <div className="dark contents">
        <div
          ref={setBar}
          role="group"
          aria-label={labels.selected(number.format(selected))}
          tabIndex={-1}
          data-slot="data-table-selection-bar"
          inert={selected === 0}
          data-hidden={selected === 0 ? "" : undefined}
          className={cn(
            "pointer-events-auto flex min-h-[calc(var(--control-height)+0.75rem)] min-w-0 flex-wrap items-center gap-x-1 gap-y-1.5 rounded-xl floating p-1.5 text-card-foreground @max-2xl/table:p-1 @max-2xl/table:[--control-padding:0.5rem] [--float:0_0_transparent] [--popover:var(--secondary)] in-[:root:not(.dark)]:[--popover:var(--background)] outline-hidden transition duration-300 ease-out focus-visible:ring-3 focus-visible:ring-ring/50 data-hidden:translate-y-3 data-hidden:scale-98 data-hidden:opacity-0 motion-reduce:transition-none",
            className,
          )}
          {...props}
        >
          <Button variant="ghost" size="icon-sm" aria-label={labels.clear} onClick={clear}>
            <XIcon />
          </Button>
          <div className="flex min-w-0 flex-col items-start justify-center px-1 @2xl/table:flex-row @2xl/table:items-center @2xl/table:gap-3">
            <p ref={smoothText} role="status" className="text-sm font-medium whitespace-nowrap tabular-nums">
              {labels.selected(number.format(selected))}
            </p>
            <span
              inert={!selectAll}
              data-hidden={selectAll ? undefined : ""}
              className="grid grid-rows-[1fr] transition-[grid-template-rows,opacity] duration-200 data-hidden:grid-rows-[0fr] data-hidden:opacity-0 motion-reduce:transition-none"
            >
              <Button
                variant="link"
                size="sm"
                className="h-auto min-h-0 justify-start overflow-hidden p-0 text-xs text-brand-text"
                onClick={selectAll}
              >
                <RollingNumber>{labels.selectAll(number.format(total))}</RollingNumber>
              </Button>
            </span>
          </div>
          <div className="ms-auto flex flex-wrap items-center gap-1.5">{children}</div>
        </div>
      </div>,
      dock,
    )
  return (
    <>
      {/* The bar comes after all the records. From here, the keyboard gets there at once. */}
      <span inert={selected === 0} className="pointer-events-none absolute inset-x-0 top-full z-3 flex justify-center">
        <button
          type="button"
          data-slot="data-table-jump"
          aria-label={labels.selected(number.format(selected))}
          onClick={() => bar.current?.focus()}
          className="dark -mt-1 inline-flex h-7 -translate-y-1 items-center gap-1.5 rounded-lg bg-secondary in-[:root:not(.dark)]:bg-background px-2.5 text-xs font-medium text-card-foreground opacity-0 shadow-float outline-hidden transition duration-200 focus-visible:translate-y-0 focus-visible:opacity-100 focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none"
        >
          <RollingNumber>{number.format(selected)}</RollingNumber>
          <ArrowDownIcon className="size-[calc(var(--icon-size)*0.875)]" />
        </button>
      </span>
      {rising}
    </>
  )
}

const lift =
  "group/column flex min-h-(--control-height) items-center gap-1 rounded-lg pe-2 transition duration-200 hover:bg-foreground/4 data-held:bg-bed data-dragging:relative data-dragging:z-1 data-dragging:bg-popover data-dragging:shadow-float motion-reduce:transition-none"
const grip =
  "flex h-(--control-height) w-7 shrink-0 touch-none cursor-grab items-center justify-center rounded-lg text-muted-foreground/60 transition duration-200 outline-hidden group-hover/column:text-foreground focus-visible:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 group-data-held/column:text-brand-text pointer-coarse:text-muted-foreground motion-reduce:transition-none [&_svg]:size-(--icon-size)"

/**
 * Shows and hides columns and puts them in order. Stands at the end of the toolbar.
 * A column is dragged to its place. The handle also works by click and by keyboard.
 */
function DataTableColumns({ className }: { className?: string }) {
  const { columns, view, setView, labels, number } = useShared()
  const [moved, setMoved] = React.useState("")
  /** The column that was picked up without dragging, and the order to go back to. */
  const [held, setHeld] = React.useState<{ id: string; columns: TableView["columns"] }>()
  const id = React.useId()
  const rows = React.useRef<HTMLUListElement>(null)
  const list = view.columns.map((place) => ({ ...columns.find(({ id }) => id === place.id)!, hidden: place.hidden }))
  const visible = list.filter(({ hidden, alwaysShown }) => !hidden || alwaysShown).length
  const ids = list.map((column) => column.id)
  const rowOf = (column: string) => rows.current?.querySelector<HTMLElement>(`[data-row="${CSS.escape(column)}"]`)

  const move = (column: string, target: string) => {
    if (column === target) return
    reorder.remember()
    setView(moveColumn(view, column, target))
    setMoved(
      labels.moved(
        list.find((one) => one.id === column)!.header,
        number.format(ids.indexOf(target) + 1),
        number.format(ids.length),
      ),
    )
  }
  const reorder = useReorder({ ids, axis: "y", parts: (column) => [rowOf(column) ?? []].flat(), onMove: move })
  const show = (id: string, shown: boolean) =>
    setView({
      ...view,
      columns: view.columns.map((column) => (column.id !== id ? column : shown ? { id } : { id, hidden: true })),
    })

  // Moving an element in the page takes the focus from it.
  const heldId = held?.id
  const idOrder = ids.join("\n")
  React.useLayoutEffect(() => {
    if (heldId) rowOf(heldId)?.querySelector<HTMLElement>("[data-grip]")?.focus()
  }, [heldId, idOrder])

  const press = (column: string) => {
    if (held && held.id !== column) move(held.id, column)
    setHeld(held ? undefined : { id: column, columns: view.columns })
  }
  const steer = (event: React.KeyboardEvent, index: number) => {
    if (!held || held.id !== ids[index]) return
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault()
      const target = ids[index + (event.key === "ArrowUp" ? -1 : 1)]
      if (target) move(ids[index]!, target)
    } else if (event.key === "Escape") {
      // Only puts the column back. The list stays open.
      event.preventDefault()
      event.stopPropagation()
      reorder.remember()
      setView({ ...view, columns: held.columns })
      setHeld(undefined)
    } else if (event.key === "Tab") setHeld(undefined)
  }

  return (
    <Popover onOpenChange={() => setHeld(undefined)}>
      <PopoverTrigger
        data-slot="data-table-columns-trigger"
        render={<Button variant="outline" className={cn("ms-auto", className)} />}
      >
        <ColumnsIcon />
        {labels.columns}
      </PopoverTrigger>
      <PopoverContent align="end" className="gap-(--space-item)">
        <PopoverTitle>{labels.columns}</PopoverTitle>
        <ul
          ref={(element) => {
            rows.current = element
            return smoothHeight(element)
          }}
          data-slot="data-table-columns"
          className="relative -mx-2 flex max-h-80 flex-col overflow-y-auto overscroll-contain"
        >
          {list.map(({ id: column, header, hidden, alwaysShown }, index) => (
            <li
              key={column}
              data-row={column}
              data-held={heldId === column ? "" : undefined}
              className={lift}
              onPointerDown={(event) => {
                // By touch, only the handle drags. The rest of the row scrolls the list.
                if (event.pointerType !== "touch" || (event.target as HTMLElement).closest("[data-grip]"))
                  reorder.start(event, column)
              }}
            >
              <button
                type="button"
                data-grip=""
                aria-label={labels.move(header)}
                aria-pressed={heldId === column}
                aria-describedby={`${id}-help`}
                className={grip}
                onClick={() => press(column)}
                onKeyDown={(event) => steer(event, index)}
              >
                <GripIcon />
              </button>
              <label className="flex min-w-0 grow items-center gap-2.5 self-stretch select-none">
                <Checkbox
                  checked={!hidden || alwaysShown}
                  disabled={alwaysShown || (!hidden && visible === 1)}
                  onCheckedChange={(checked) => show(column, checked)}
                />
                <span className="truncate">{header}</span>
              </label>
            </li>
          ))}
        </ul>
        <p id={`${id}-help`} hidden>
          {labels.moveHelp}
        </p>
        <p role="status" className="sr-only">
          {moved}
        </p>
      </PopoverContent>
    </Popover>
  )
}

export {
  DataTable,
  DataTableColumns,
  DataTableSelectionBar,
  DataTableToolbar,
  type DataTableColumn,
  type DataTableLabels,
  type DataTableProps,
}

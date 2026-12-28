/** How a person looks at a table. Plain JSON, so an app can store it, put it in a link, and let an agent write it. */
export interface TableView<F = unknown> {
  version: 1
  sorting: { column: string; direction: "asc" | "desc" }[]
  /** Every column, in order. */
  columns: { id: string; hidden?: true }[]
  pageSize: 10 | 25 | 50 | 100
  /** The app decides what a filter looks like. null means none. */
  filter: F | null
}

/** Chosen records, or every record that matches the filter except some. The app must apply the filter itself when it acts on them. */
export type TableSelection<F = unknown> =
  { kind: "records"; ids: string[] } | { kind: "matching"; filter: F | null; except: string[] }

/** How many records a page can hold. */
export const pageSizes = [10, 25, 50, 100] as const

const isObject = (input: unknown): input is Record<string, unknown> =>
  typeof input === "object" && input !== null && !Array.isArray(input)
const objects = (input: unknown) => (Array.isArray(input) ? input.filter(isObject) : [])
const firstOf = <T>(list: T[], key: (item: T) => unknown) =>
  list.filter((item, index) => list.findIndex((other) => key(other) === key(item)) === index)

/** Makes a view out of anything: a stored value, a link, an answer of an agent. What it does not know is left out. The filter is passed on unchecked. */
export function readTableView<F = unknown>(input: unknown, columnIds: string[]): TableView<F> {
  const view = isObject(input) && input.version === 1 ? input : {}
  const known = (id: unknown): id is string => typeof id === "string" && columnIds.includes(id)
  const sorting = objects(view.sorting).flatMap(({ column, direction }) =>
    known(column) && (direction === "asc" || direction === "desc") ? [{ column, direction } as const] : [],
  )
  const saved = objects(view.columns).flatMap(({ id, hidden }) =>
    known(id) ? [hidden === true ? ({ id, hidden } as const) : { id }] : [],
  )
  const columns: TableView["columns"] = firstOf([...saved, ...columnIds.map((id) => ({ id }))], ({ id }) => id)
  const [first, ...rest] = columns
  return {
    version: 1,
    sorting: firstOf(sorting, ({ column }) => column),
    columns: first && columns.every(({ hidden }) => hidden) ? [{ id: first.id }, ...rest] : columns,
    pageSize: pageSizes.find((size) => size === view.pageSize) ?? 25,
    filter: (view.filter ?? null) as F | null,
  }
}

/** Whether a record is selected, by its own id or as one of all. */
export const isSelected = (selection: TableSelection, id: string) =>
  selection.kind === "records" ? selection.ids.includes(id) : !selection.except.includes(id)

/** Selects these records, or no longer. */
export function selectRecords<F>(selection: TableSelection<F>, ids: string[], selected: boolean): TableSelection<F> {
  const change = (list: string[], add: boolean) =>
    add ? [...new Set([...list, ...ids])] : list.filter((id) => !ids.includes(id))
  return selection.kind === "records"
    ? { ...selection, ids: change(selection.ids, selected) }
    : { ...selection, except: change(selection.except, !selected) }
}

/** Selects a record, or no longer. */
export const toggleSelected = <F>(selection: TableSelection<F>, id: string) =>
  selectRecords(selection, [id], !isSelected(selection, id))

/** How many records are selected, when total match the filter. */
export const countSelected = (selection: TableSelection, total: number) =>
  selection.kind === "records" ? selection.ids.length : Math.max(total - selection.except.length, 0)

/** The same text for the same filter, in whatever order its keys were written. */
export const filterKey = (filter: unknown) =>
  JSON.stringify(filter ?? null, (_, value: unknown) =>
    isObject(value) ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1))) : value,
  )

/** "All that match" means something else once the filter changes, so it is dropped then. */
export const keepSelection = <F>(selection: TableSelection<F>, view: TableView<F>): TableSelection<F> =>
  selection.kind === "matching" && filterKey(selection.filter) !== filterKey(view.filter)
    ? { kind: "records", ids: [] }
    : selection

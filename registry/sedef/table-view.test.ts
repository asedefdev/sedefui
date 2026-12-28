import { expect, test } from "vitest"
import {
  countSelected,
  isSelected,
  keepSelection,
  readTableView,
  selectRecords,
  type TableSelection,
  type TableView,
  toggleSelected,
} from "./lib/table-view"

const ids = ["name", "term", "amount"]
const plain: TableView = {
  version: 1,
  sorting: [],
  columns: [{ id: "name" }, { id: "term" }, { id: "amount" }],
  pageSize: 25,
  filter: null,
}

test("readTableView accepts any input and never throws", () => {
  for (const input of [
    null,
    undefined,
    "x",
    7,
    [],
    {},
    { version: 2, pageSize: 50, filter: "a" },
    { version: 1, sorting: "name", columns: 3, pageSize: 7 },
  ])
    expect(readTableView(input, ids)).toEqual(plain)
  expect(
    readTableView(
      {
        version: 1,
        sorting: [
          null,
          { column: "gone", direction: "asc" },
          { column: "name", direction: "up" },
          { column: "term", direction: "desc" },
          { column: "term", direction: "asc" },
        ],
        columns: [null, { id: "amount" }, { id: "amount", hidden: true }, { id: "gone" }],
      },
      ids,
    ),
  ).toEqual({
    ...plain,
    sorting: [{ column: "term", direction: "desc" }],
    columns: [{ id: "amount" }, { id: "name" }, { id: "term" }],
  })
  expect(readTableView({ version: 1 }, [])).toEqual({ ...plain, columns: [] })
})
test("it keeps what it knows, adds new columns at the end, and never hides every column", () => {
  const view = {
    version: 1,
    sorting: [],
    columns: [{ id: "term", hidden: true }, { id: "name" }],
    pageSize: 100,
    filter: { city: "İzmir" },
  }
  expect(readTableView(view, ids)).toEqual({
    ...view,
    columns: [{ id: "term", hidden: true }, { id: "name" }, { id: "amount" }],
  })
  expect(readTableView({ ...view, columns: ids.map((id) => ({ id, hidden: true })) }, ids).columns).toEqual([
    { id: "name" },
    { id: "term", hidden: true },
    { id: "amount", hidden: true },
  ])
})
test("a view survives JSON.stringify and JSON.parse unchanged", () => {
  const view: TableView = {
    version: 1,
    sorting: [{ column: "amount", direction: "desc" }],
    columns: [{ id: "amount" }, { id: "name", hidden: true }, { id: "term" }],
    pageSize: 50,
    filter: { text: "a", tags: ["b"] },
  }
  expect(readTableView(JSON.parse(JSON.stringify(view)), ids)).toEqual(view)
})
test("matching selects everything except the listed ids, and counts total minus except", () => {
  let selection: TableSelection = { kind: "matching", filter: null, except: [] }
  expect(isSelected(selection, "a")).toBe(true)
  selection = toggleSelected(selection, "a")
  expect(selection).toEqual({ kind: "matching", filter: null, except: ["a"] })
  expect(isSelected(selection, "a")).toBe(false)
  expect(countSelected(selection, 1248)).toBe(1247)
  expect(countSelected(selection, 0)).toBe(0)
  expect(toggleSelected(selection, "a")).toEqual({ kind: "matching", filter: null, except: [] })
})
test("chosen records are switched one by one or together, each only once", () => {
  const selection = toggleSelected({ kind: "records", ids: [] }, "a")
  expect(selectRecords(selection, ["a", "b"], true)).toEqual({ kind: "records", ids: ["a", "b"] })
  expect(selectRecords({ kind: "records", ids: ["a", "b", "c"] }, ["a", "c"], false)).toEqual({
    kind: "records",
    ids: ["b"],
  })
  expect(selectRecords({ kind: "matching", filter: 1, except: ["a", "b"] }, ["b", "c"], true)).toEqual({
    kind: "matching",
    filter: 1,
    except: ["a"],
  })
  expect(countSelected({ kind: "records", ids: ["a", "b"] }, 1248)).toBe(2)
})
test("a changed filter drops a matching selection and keeps chosen records", () => {
  const matching: TableSelection = { kind: "matching", filter: { city: "İzmir", open: true }, except: ["a"] }
  expect(keepSelection(matching, { ...plain, filter: { open: true, city: "İzmir" } })).toBe(matching)
  expect(keepSelection(matching, { ...plain, filter: { city: "Ankara", open: true } })).toEqual({
    kind: "records",
    ids: [],
  })
  expect(keepSelection(matching, plain)).toEqual({ kind: "records", ids: [] })
  const chosen: TableSelection = { kind: "records", ids: ["a"] }
  expect(keepSelection(chosen, plain)).toBe(chosen)
})

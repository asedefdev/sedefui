import { expect, test } from "vitest"
import { changesIn, dataRows, findInData, firstWords, outerOf, pathTo } from "./data-tree"

const all = () => true
const show = (value: unknown, before?: { value: unknown }, onlyChanges = false) =>
  dataRows(value, { before, isOpen: all, onlyChanges }).map(({ id, state }) => (state ? `${id} ${state}` : id))

test("writes a path as code would, and puts odd names in quotes", () => {
  expect(pathTo(pathTo("", "lines"), 2)).toBe("lines[2]")
  expect(pathTo("lines[2]", "price")).toBe("lines[2].price")
  expect(pathTo("lines[2]", "tax number")).toBe('lines[2]["tax number"]')
  expect(pathTo("", "şehir")).toBe("şehir")
})
test("knows what holds a path, also when a name has a point in it", () => {
  expect(outerOf("lines[2].price")).toEqual(["lines", "lines[2]"])
  expect(outerOf('a["b.c"].d')).toEqual(["a", 'a["b.c"]'])
  expect(outerOf("name")).toEqual([])
})
test("what is closed is not looked at", () => {
  const large = {
    get inside(): unknown {
      return { a: 1 }
    },
  }
  expect(dataRows(large, { isOpen: () => false }).map(({ id }) => id)).toEqual(["inside"])
  expect(show({ a: { b: [1, { c: 2 }] } })).toEqual(["a", "a.b", "a.b[0]", "a.b[1]", "a.b[1].c"])
})
test("says what is new, gone and changed", () => {
  const [now, before] = [
    { a: 1, b: 2, d: { e: 1, f: 2 } },
    { a: 1, b: 3, c: 4, d: { e: 1, f: 3 } },
  ]
  expect(show(now, { value: before })).toEqual(["a", "b changed", "d", "d.e", "d.f changed", "-c gone"])
  expect(show(now, { value: before }, true)).toEqual(["b changed", "d", "d.f changed", "-c gone"])
  expect(changesIn(now, before)).toBe(3)
})
test("records with an id are the same wherever they stand", () => {
  const before = [
    { id: "a", n: 1 },
    { id: "b", n: 2 },
  ]
  const now = [
    { id: "b", n: 2 },
    { id: "c", n: 3 },
  ]
  expect(show(now, { value: before }, true)).toEqual(["[1] new", "[1].id", "[1].n", "-[0] gone", "-[0].id", "-[0].n"])
  expect(changesIn(now, before)).toBe(2)
})
test("finds words in names and values, without case and accents, and says what has to be open", () => {
  const { found, around } = findInData({ supplier: { city: "İzmir", tax: 12 }, lines: [{ city: "Lyon" }] }, "izmir")
  expect([found, [...around]]).toEqual([["supplier.city"], ["supplier"]])
  expect(findInData({ a: [1, 21, 3] }, "1").found).toEqual(["a[0]", "a[1]"])
})
test("a hundred thousand values are walked in no time", () => {
  const data = { rows: Array.from({ length: 100_000 }, (_, id) => ({ id, name: `Invoice ${id}` })) }
  const start = performance.now()
  expect(dataRows(data, { isOpen: (id) => id === "rows" })).toHaveLength(100_001)
  expect(findInData(data, "invoice 99999").found).toEqual(["rows[99999].name"])
  expect(performance.now() - start).toBeLessThan(1500)
})
test("the first plain values say what is in it", () => {
  expect(firstWords({ id: null, name: "Marmara", in: {}, n: 3, x: 1, y: 2 }, String)).toEqual(["Marmara", "3", "1"])
})
test("knows what holds a path when a name ends in a backslash", () => {
  const path = pathTo(pathTo("a", "b\\"), "c.d")
  expect(outerOf(path)).toEqual(["a", pathTo("a", "b\\")])
  expect(outerOf(pathTo(path, 'x"y'))).toEqual(["a", pathTo("a", "b\\"), path])
})
test("a list that became a record is one changed value, and nothing in it is", () => {
  const rows = dataRows({ a: { x: 1, y: 2 } }, { before: { value: { a: [1, 2] } }, isOpen: all })
  expect(rows.map(({ id, state, changes }) => [id, state, changes])).toEqual([
    ["a", "changed", 1],
    ["a.x", undefined, 0],
    ["a.y", undefined, 0],
  ])
  expect(rows[0]!.before).toEqual([1, 2])
  expect(show({ x: 1 }, { value: [1] })).toEqual(["x new"])
})
test("no two rows have the same id, whatever is gone", () => {
  const before = [
    { id: "a", list: [{ id: 1, n: 1 }], note: "x" },
    { id: "b", list: [{ id: 2, n: 1 }], note: { y: 1 } },
  ]
  const now = [
    { id: "c", list: [] },
    { id: "a", list: [{ id: 3 }] },
  ]
  const ids = dataRows(now, { before: { value: before }, isOpen: all }).map(({ id }) => id)
  expect(new Set(ids).size).toBe(ids.length)
})

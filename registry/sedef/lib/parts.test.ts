import { expect, test } from "vitest"
import { layParts, partsRest, readParts } from "./parts"

const flat = (...values: number[]) => readParts(values.map((value, at) => ({ id: `${at}`, name: `${at}`, value })))
const end = (pieces: { at: number; size: number }[]) => pieces.at(-1)!.at + pieces.at(-1)!.size

test("a part is what its own parts add up to, and the largest comes first", () => {
  const [first, second] = readParts([
    { id: "a", name: "A", value: 40 },
    {
      id: "b",
      name: "B",
      value: 1,
      parts: [
        { id: "c", name: "C", value: 20 },
        { id: "d", name: "D", value: 70 },
        { id: "e", name: "E", value: -5 },
      ],
    },
  ])
  expect([first!.id, first!.sum]).toEqual(["b", 90])
  expect(first!.parts.map(({ id, sum }) => [id, sum])).toEqual([
    ["d", 70],
    ["c", 20],
    ["e", 0],
  ])
  expect(second!.sum).toBe(40)
})
test("the small ones share one piece, and its sum is theirs", () => {
  const pieces = layParts(flat(500, 300, 100, 40, 30, 20, 10), 1000, 80, 4)
  expect(pieces.map(({ id }) => id)).toEqual(["0", "1", "2", partsRest])
  expect(pieces.at(-1)!.sum).toBe(100)
  expect(pieces.at(-1)!.parts).toHaveLength(4)
  expect(end(pieces)).toBeCloseTo(1000)
  expect(pieces[0]!.size / pieces[1]!.size).toBeCloseTo(5 / 3)
})
test("a single small one keeps its name and gets room for it", () => {
  const pieces = layParts(flat(990, 10), 500, 80, 4)
  expect(pieces.map(({ id }) => id)).toEqual(["0", "1"])
  expect(pieces[1]!.size).toBeCloseTo(80)
})
test("a thousand of the same size still show some by name", () => {
  const pieces = layParts(flat(...Array.from({ length: 1000 }, () => 5)), 900, 80, 4)
  expect(pieces.length).toBeGreaterThan(5)
  expect(pieces.at(-1)!.id).toBe(partsRest)
  expect(pieces.reduce((all, { sum }) => all + sum, 0)).toBe(5000)
  expect(end(pieces)).toBeCloseTo(900)
})
test("nothing, only zeros, and hardly any room", () => {
  expect(layParts([], 500, 80, 4)).toEqual([])
  expect(end(layParts(flat(0, 0), 500, 80, 4))).toBeCloseTo(500)
  expect(end(layParts(flat(5, 4, 3, 2, 1), 60, 80, 4))).toBeCloseTo(60)
})

import { expect, test } from "vitest"
import { sameLines } from "./lines"

const lines = (text: string) => text.split("")

test("the same lines are found in their order", () => {
  expect(sameLines(lines("abcd"), lines("axcd"))).toEqual([
    [0, 0],
    [2, 2],
    [3, 3],
  ])
  expect(sameLines([], lines("ab"))).toEqual([])
  expect(sameLines(lines("ab"), lines("ab"))).toEqual([
    [0, 0],
    [1, 1],
  ])
})
test("lines that come more than once are matched between those that come once", () => {
  // Each letter y is there twice, and only the x between them tells which is which.
  expect(sameLines(lines("yyxyy"), lines("yxyyy"))).toEqual([
    [0, 0],
    [2, 1],
    [3, 2],
    [4, 3],
  ])
})
test("a line that moved counts once", () => {
  const pairs = sameLines(lines("abcde"), lines("bcdea"))
  expect(pairs).toEqual([
    [1, 0],
    [2, 1],
    [3, 2],
    [4, 3],
  ])
})
test("two texts of 100,000 lines with changes at both ends are compared at once", () => {
  const before = Array.from({ length: 100_000 }, (_, at) => (at % 3 ? `line ${at}` : ""))
  const after = before.map((line, at) => (at === 1 || at === 99_998 ? "changed" : line))
  const start = performance.now()
  expect(sameLines(before, after)).toHaveLength(99_998)
  expect(performance.now() - start).toBeLessThan(3000)
})

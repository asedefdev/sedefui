import { expect, test } from "vitest"
import { fitPanes, type PanePlace, pullLine } from "./pane-sizes"

const panes = [
  { id: "views", min: 160, size: 20 },
  { id: "list", min: 240, size: 30 },
  { id: "letter", min: 320, size: 50 },
]
const none: PanePlace = { sizes: {}, closed: [], last: [] }
const fit = (room: number, place = none, isSingle = false) =>
  fitPanes(room, panes, place, 44, isSingle).map(({ width, isOpen }) => (isOpen ? Math.round(width) : "closed"))

test("each one gets its share, and nobody less than it needs", () => {
  expect(fit(1000)).toEqual([200, 300, 500])
  expect(fit(760)).toEqual([160, 240, 360])
  expect(fitPanes(1000, panes, none, 44).reduce((all, { width }) => all + width, 0)).toBe(1000)
})

test("without enough room the smallest closes first, and one stays", () => {
  expect(fit(700)).toEqual(["closed", 246, 410])
  expect(fit(500)).toEqual(["closed", "closed", 412])
  expect(fit(100)).toEqual(["closed", "closed", 12])
  expect(fit(1000, none, true)).toEqual(["closed", "closed", 912])
})

test("what was opened last stays the longest, and what was closed stays closed", () => {
  expect(fit(500, { ...none, last: ["views"] })).toEqual([412, "closed", "closed"])
  expect(fit(1000, { ...none, closed: ["list"] })).toEqual([273, "closed", 683])
  expect(fit(1000, { ...none, closed: ["views", "list", "letter"] })).toEqual(["closed", "closed", 912])
  expect(fit(1000, { ...none, sizes: { views: 50 } })).toEqual([380, 240, 380])
})

const side = (width: number, min: number, isOpen = true) => ({ width, min, isOpen })
test("a line stops at what a side needs, and closes it when it is pulled much further", () => {
  const [a, b] = [side(300, 160), side(500, 320)]
  expect(pullLine(a, b, 50, 44).widths).toEqual([350, 450])
  expect(pullLine(a, b, -200, 44)).toEqual({ widths: [160, 640], isOpen: [true, true] })
  expect(pullLine(a, b, -230, 44)).toEqual({ widths: [44, 756], isOpen: [false, true] })
  expect(pullLine(a, b, 400, 44)).toEqual({ widths: [756, 44], isOpen: [true, false] })
})

test("where only one fits, the line goes to the other end", () => {
  const [a, b] = [side(44, 160, false), side(356, 320)]
  expect(pullLine(a, b, 100, 44).isOpen).toEqual([false, true])
  expect(pullLine(a, b, 200, 44).isOpen).toEqual([true, false])
  expect(pullLine(a, b, 24, 44, true).isOpen).toEqual([true, false])
})

test("one more step of the keyboard closes a side, and the next one back opens it", () => {
  expect(pullLine(side(180, 160), side(600, 320), -24, 44, true).widths).toEqual([160, 620])
  expect(pullLine(side(160, 160), side(620, 320), -24, 44, true).isOpen).toEqual([false, true])
  expect(pullLine(side(44, 160, false), side(736, 320), 24, 44, true)).toEqual({
    widths: [160, 620],
    isOpen: [true, true],
  })
})

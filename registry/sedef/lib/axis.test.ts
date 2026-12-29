import { expect, test } from "vitest"
import { apart, axisOf, monthStarts } from "./axis"

test("a scale has round steps and holds both ends", () => {
  expect(axisOf(0, 412)).toEqual([0, 200, 400, 600])
  expect(axisOf(-0.12, 0.31)).toEqual([-0.2, 0, 0.2, 0.4])
  expect(axisOf(0, 0.3)).toEqual([0, 0.1, 0.2, 0.3])
  expect(axisOf(5, 5)[0]).toBeLessThanOrEqual(5)
  expect(axisOf(0, 0).length).toBeGreaterThan(1)
})
test("months are named where they begin", () => {
  expect(monthStarts(["2026-01-05", "2026-01-26", "2026-02-02", "2026-02-09", "2026-03-02", "2026-03-09"])).toEqual([
    2, 4,
  ])
  const days = Array.from(
    { length: 60 },
    (_, at) => `${2020 + Math.floor(at / 12)}-${String((at % 12) + 1).padStart(2, "0")}-01`,
  )
  expect(monthStarts(days, 13).length).toBeLessThanOrEqual(13)
})
const nearest = (places: number[]) => {
  const sorted = [...places].sort((a, b) => a - b)
  return Math.min(...sorted.slice(1).map((one, index) => one - sorted[index]!))
}
test("names with room stay where they wish to be", () => {
  expect(apart([20, 100, 60], 20, 200)).toEqual([20, 100, 60])
})
test("names that would touch move apart around their middle and keep their order", () => {
  const places = apart([100, 102, 104], 20, 300)
  expect(places).toEqual([82, 102, 122])
  expect(apart([100, 100], 20, 300)).toEqual([90, 110])
})
test("twelve at one end all fit, and none leaves the room", () => {
  const places = apart(
    Array.from({ length: 12 }, (_, at) => 290 + at),
    24,
    300,
  )
  expect(nearest(places)).toBeCloseTo(24)
  expect(Math.max(...places)).toBeCloseTo(288)
  expect(Math.min(...places)).toBeGreaterThanOrEqual(12)
  // With less room than they need they share it.
  expect(nearest(apart([5, 5, 5, 5], 24, 60))).toBeCloseTo(15)
})

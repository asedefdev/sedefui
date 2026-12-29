import { expect, test } from "vitest"
import { fitOf, isSameInAll, shortOf } from "./plans"

const plans = [
  { id: "small", values: { people: 3, space: 10, export: true } },
  { id: "team", values: { people: 25, space: 100, export: true } },
  { id: "all", values: { people: Infinity, space: 1000, export: true, audit: true } },
]
test("the smallest plan that has enough of everything fits", () => {
  expect(fitOf(plans, { people: 3, space: 10 })?.id).toBe("small")
  expect(fitOf(plans, { people: 2, space: 11 })?.id).toBe("team")
  expect(fitOf(plans, { people: 5000 })?.id).toBe("all")
  expect(fitOf(plans, { space: 5000 })).toBeUndefined()
  expect(shortOf(plans[0]!, { people: 8, space: 42 })).toEqual(["people", "space"])
})
test("what is the same in every plan is known", () => {
  expect(isSameInAll(plans, "export")).toBe(true)
  expect(isSameInAll(plans, "people")).toBe(false)
  expect(isSameInAll(plans, "audit")).toBe(false)
  expect(isSameInAll(plans.slice(0, 1), "export")).toBe(false)
})

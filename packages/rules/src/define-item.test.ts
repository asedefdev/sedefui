import { expect, test } from "vitest"
import { checks, defineItem, guidelines, type ItemRules } from "./index"

const valid: ItemRules = {
  name: "sample",
  title: "Sample",
  kind: "component",
  group: "Input" as const,
  version: "0.1.0",
  tier: "free",
  summary: "A sample.",
  keywords: [],
  useWhen: ["Testing."],
  avoidWhen: [],
  parts: [],
  variants: [],
  accessibility: [],
  examples: [],
  checks: ["field-label"],
  dependencies: [],
  registryDependencies: [],
  changelog: [{ version: "0.1.0", notes: "First version." }],
}

test("returns a valid item unchanged", () => {
  expect(defineItem(valid)).toEqual(valid)
})
test("rejects an item whose changelog lacks the current version", () => {
  expect(() => defineItem({ ...valid, version: "0.2.0" })).toThrow(/changelog.*0\.2\.0/)
})
test("rejects a bad example without a violated check", () => {
  expect(() => defineItem({ ...valid, examples: [{ title: "x", kind: "bad", code: "<a/>" }] })).toThrow(/violates/)
})
test("rejects a violated check the item does not list", () => {
  expect(() =>
    defineItem({
      ...valid,
      checks: [],
      examples: [{ title: "x", kind: "bad", violates: "field-label", code: "<a/>" }],
    }),
  ).toThrow(/field-label/)
})
test("every check has a message and a fix", () => {
  for (const [id, check] of Object.entries(checks)) {
    expect(check.id).toBe(id)
    expect(check.message).not.toBe("")
    expect(check.fix).not.toBe("")
  }
})
test("single-primary and confirm-destructive are warnings", () => {
  expect(
    Object.values(checks)
      .filter((c) => c.severity === "warning")
      .map((c) => c.id),
  ).toEqual(["single-primary", "confirm-destructive", "disabled-reason", "notice-parts"])
})
test("every guideline topic has four to six entries", () => {
  expect(Object.keys(guidelines).sort()).toEqual(["copy", "density", "layout", "motion", "states"])
  for (const entries of Object.values(guidelines)) {
    expect(entries.length).toBeGreaterThanOrEqual(4)
    expect(entries.length).toBeLessThanOrEqual(6)
  }
})

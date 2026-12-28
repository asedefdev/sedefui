import type { ItemRules } from "@sedef/rules"
import { expect, test } from "vitest"
import { checkSource } from "./check-source"

const items = Object.values(
  import.meta.glob<ItemRules>("../../../registry/sedef/**/*.rules.ts", { eager: true, import: "default" }),
)
const examples = items.flatMap((item) =>
  item.examples.map((example) => ({ ...example, label: `${item.name}: ${example.title}` })),
)

test("finds the rule files", () =>
  expect(items.map((i) => i.name)).toEqual(expect.arrayContaining(["button", "dialog", "field", "input", "theme"])))
test.each(examples.filter((e) => e.kind === "good"))("good example is clean: $label", ({ code }) => {
  expect(checkSource(code, "example.tsx")).toEqual([])
})
test.each(examples.filter((e) => e.kind === "bad"))("bad example is caught: $label", ({ code, violates }) => {
  expect(checkSource(code, "example.tsx").map((f) => f.check)).toContain(violates)
})

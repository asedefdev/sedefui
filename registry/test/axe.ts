import axe from "axe-core"
import { expect } from "vitest"

/** Fails with the rule id and the offending element, not just a count. */
export async function expectNoAxeViolations(root: Element): Promise<void> {
  const result = await axe.run(root, {
    runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
  })
  expect(result.violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.html} ${n.failureSummary ?? ""}`))).toEqual(
    [],
  )
}

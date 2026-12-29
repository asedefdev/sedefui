import { expect, test } from "vitest"
import { page } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Ranking, type RankingItem } from "./ranking"

const items: RankingItem[] = [
  { id: "a", name: "Google", value: 1240 },
  { id: "b", name: "Instagram", value: 310 },
  { id: "c", name: "Doğrudan", value: 0 },
]
const list = (all = items, max?: number) => (
  <main className="w-80 bg-card">
    <Ranking label="Kaynaklar" locale="tr-TR" empty="Henüz ziyaretçi yok" items={all} max={max} />
  </main>
)
const widths = () => {
  const full = page.getByRole("list").element().getBoundingClientRect().width
  return [...document.querySelectorAll("[data-slot=ranking-bar]")].map((bar) =>
    Math.round((bar.getBoundingClientRect().width / full) * 100),
  )
}

test("the largest fills the row, the others follow, and none has no bar", async () => {
  await render(list())
  await settle()
  expect(widths()).toEqual([100, 25, 0])
  expect(document.querySelector("[data-slot=ranking-item]")!.textContent).toContain("1.240")
})
test("two lists can share one measure", async () => {
  await render(list(items, 2480))
  await settle()
  expect(widths()).toEqual([50, 13, 0])
})
test("when the order changes, the rows stay the same ones and slide", async () => {
  const screen = await render(list())
  const first = document.querySelector("[data-slot=ranking-item]")
  await screen.rerender(list([{ ...items[1]!, value: 2000 }, items[0]!, items[2]!]))
  expect(document.querySelectorAll("[data-slot=ranking-item]")[1]).toBe(first)
  expect(first!.getAnimations().length).toBeGreaterThan(0)
})
test("says it in words while nothing is counted", async () => {
  await render(list([]))
  await expect.element(page.getByText("Henüz ziyaretçi yok")).toBeVisible()
})
test.each(["light", "dark"] as const)("has no accessibility violations: %s", async (theme) => {
  setTheme(theme)
  await render(list())
  await settle()
  await expectNoAxeViolations(document.body)
})

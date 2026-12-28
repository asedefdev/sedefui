import { afterEach, expect, test } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { SegmentedControl, SegmentedControlItem } from "./segmented-control"

const ranges = [
  ["day", "Gün"],
  ["week", "Hafta"],
  ["month", "Ay"],
  ["year", "Bütün yıl"],
] as const
const example = (dir?: "rtl") => (
  <form dir={dir}>
    <SegmentedControl name="range" defaultValue="week" aria-label="Aralık">
      {ranges.map(([value, label]) => (
        <SegmentedControlItem key={value} value={value}>
          {label}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  </form>
)
const item = (name: string) => page.getByRole("radio", { name, exact: true })
const box = (element: Element) => element.getBoundingClientRect()
const thumb = () => box(document.querySelector("[data-slot=segmented-control-thumb]")!)
afterEach(() => page.viewport(1024, 768))

test("is a named group with exactly one choice", async () => {
  await render(example())
  await expect.element(page.getByRole("radiogroup", { name: "Aralık" })).toBeVisible()
  expect(document.querySelectorAll("[role=radio][aria-checked=true]")).toHaveLength(1)
  await expect.element(item("Hafta")).toBeChecked()
})
test("arrow keys move the choice, and clicking the chosen one keeps it", async () => {
  await render(example())
  ;(item("Hafta").element() as HTMLElement).focus()
  await userEvent.keyboard("{ArrowRight}")
  await expect.element(item("Ay")).toBeChecked()
  await item("Ay").click()
  await expect.element(item("Ay")).toBeChecked()
})
test("submits its value", async () => {
  const screen = await render(example())
  await item("Gün").click()
  expect(new FormData(screen.container.querySelector("form")!).getAll("range")).toEqual(["day"])
})
test("every segment is as wide as the widest", async () => {
  await render(example())
  expect(new Set(ranges.map(([, label]) => Math.round(box(item(label).element()).width))).size).toBe(1)
})
test.each([undefined, "rtl"] as const)("the thumb lies under the choice, dir=%s", async (dir) => {
  await render(example(dir))
  for (const [, label] of ranges) {
    await item(label).click()
    await settle()
    const [under, choice] = [thumb(), box(item(label).element())]
    expect(Math.abs(under.left - choice.left), label).toBeLessThan(1)
    expect(Math.abs(under.width - choice.width), label).toBeLessThan(1)
  }
})
test("without a choice there is no thumb", async () => {
  await render(
    <SegmentedControl aria-label="Aralık">
      <SegmentedControlItem value="a">A</SegmentedControlItem>
      <SegmentedControlItem value="b">B</SegmentedControlItem>
    </SegmentedControl>,
  )
  expect(getComputedStyle(document.querySelector("[data-slot=segmented-control-thumb]")!).opacity).toBe("0")
})
test("a long label is cut on a small screen, and keeps its full name", async () => {
  await page.viewport(320, 600)
  await render(
    <SegmentedControl aria-label="Görünüm" defaultValue="a">
      <SegmentedControlItem value="a">Değerlendirme bekleyenler</SegmentedControlItem>
      <SegmentedControlItem value="b">Onaylanmış sözleşmeler</SegmentedControlItem>
    </SegmentedControl>,
  )
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320)
  await expect.element(item("Onaylanmış sözleşmeler")).toBeVisible()
})
test("a disabled segment cannot be chosen", async () => {
  await render(
    <SegmentedControl aria-label="Aralık" defaultValue="a">
      <SegmentedControlItem value="a">A</SegmentedControlItem>
      <SegmentedControlItem value="b" disabled>
        B
      </SegmentedControlItem>
    </SegmentedControl>,
  )
  await expect.element(item("B")).toBeDisabled()
})
test.each(["light", "dark"])("has no axe violations in %s", async (theme) => {
  setTheme(theme)
  const screen = await render(example())
  await expectNoAxeViolations(screen.container)
})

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
const days = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"]
const week = (count: number, wrap?: boolean) => (
  <SegmentedControl aria-label="Gün" defaultValue="Salı" wrap={wrap}>
    {days.slice(0, count).map((day) => (
      <SegmentedControlItem key={day} value={day}>
        {day}
      </SegmentedControlItem>
    ))}
  </SegmentedControl>
)
const rowsOf = (count: number) => {
  const tops = days.slice(0, count).map((day) => Math.round(box(item(day).element()).top))
  return [...new Set(tops)].map((top) => tops.filter((one) => one === top).length)
}
const isWhole = (day: string) => {
  const text = item(day).element().firstElementChild!
  return text.scrollWidth <= text.clientWidth
}
test("more than five go on in a second row instead of being cut, and the plate follows", async () => {
  await page.viewport(1000, 700)
  await render(week(7))
  await expect.poll(() => rowsOf(7)).toEqual([7])
  await page.viewport(390, 700)
  await expect.poll(() => rowsOf(7)).toEqual([4, 3])
  expect(days.every(isWhole)).toBe(true)
  expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(390)
  for (const day of ["Pazar", "Çarşamba"]) {
    await item(day).click()
    await settle()
    const [under, choice] = [box(document.querySelector("[data-under]")!), box(item(day).element())]
    for (const side of ["left", "top", "width", "height"] as const)
      expect(Math.abs(under[side] - choice[side]), `${day} ${side}`).toBeLessThan(1.5)
  }
  ;(item("Çarşamba").element() as HTMLElement).focus()
  await userEvent.keyboard("{ArrowRight}")
  await expect.element(item("Perşembe")).toBeChecked()
  // As few rows as there is room for, and all of them about equally long.
  await page.viewport(320, 700)
  await expect.poll(() => rowsOf(7)).toEqual([3, 3, 1])
  expect(days.every(isWhole)).toBe(true)
  await page.viewport(1000, 700)
  await expect.poll(() => rowsOf(7)).toEqual([7])
})
test("five or less stay in one line, unless the app lets them wrap", async () => {
  await page.viewport(320, 700)
  const screen = await render(week(5))
  await settle()
  expect(rowsOf(5)).toEqual([5])
  await screen.rerender(week(5, true))
  await expect.poll(() => rowsOf(5)).toEqual([3, 2])
  expect(days.slice(0, 5).every(isWhole)).toBe(true)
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

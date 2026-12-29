import * as React from "react"
import { beforeEach, expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { DateRange, type DateRangeLabels, type DateRangeProps, type DayRange } from "./date-range"

const labels: DateRangeLabels = {
  range: (from, to) => `${from} ile ${to} arası`,
  days: (count) => `${count} gün`,
  lastDays: (count) => `Son ${count} gün`,
  thisMonth: "Bu ay",
  quarter: (quarter, year) => `${quarter}. çeyrek, mali ${year}`,
  yearSoFar: (year) => `Mali ${year}, bugüne kadar`,
  year: (year) => `Mali ${year}`,
  choices: "Dönemler",
  earlier: "Önceki ay",
  later: "Sonraki ay",
  move: "Aralığın tamamını kaydır",
}
const onValueChange = vi.fn<(range: DayRange) => void>()
function Range({ dir, value: start, ...props }: Partial<DateRangeProps> & { dir?: "rtl" }) {
  const [value, setValue] = React.useState(start ?? { from: "2026-12-07", to: "2026-12-11" })
  return (
    <main dir={dir} className="bg-background p-4">
      <DateRange
        today="2026-12-28"
        yearStart={4}
        locale="tr-TR"
        labels={labels}
        {...props}
        value={value}
        onValueChange={(range) => {
          onValueChange(range)
          setValue(range)
        }}
      />
    </main>
  )
}
const show = async (props: Parameters<typeof Range>[0] = {}) => {
  await render(<Range {...props} />)
  await settle()
}
beforeEach(async () => {
  onValueChange.mockClear()
  await page.viewport(1024, 768)
})
const day = (date: string) => document.querySelector<HTMLElement>(`[data-day="${date}"]`)!
const middle = (element: Element) => {
  const { left, top, width, height } = element.getBoundingClientRect()
  return { clientX: left + width / 2, clientY: top + height / 2 }
}
/** Presses on one element and lets go on another, as a hand does. */
const pull = (from: Element, to: { clientX: number; clientY: number }) => {
  const send = (type: string, at: { clientX: number; clientY: number }) =>
    from.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, button: 0, isPrimary: true, ...at }))
  // A pointer that a test invents cannot be captured.
  const capture = vi.spyOn(Element.prototype, "setPointerCapture").mockImplementation(() => {})
  send("pointerdown", middle(from))
  send("pointermove", to)
  send("pointerup", to)
  capture.mockRestore()
}
const last = () => onValueChange.mock.lastCall?.[0]

test("says the range, how long it is, and which period it is", async () => {
  await show({ value: { from: "2026-10-01", to: "2026-12-31" } })
  await expect.element(page.getByText("1 Eki 2026 ile 31 Ara 2026 arası", { exact: true })).toBeVisible()
  await expect.element(page.getByText("92 gün, 3. çeyrek, mali 2027")).toBeVisible()
  await expect
    .element(page.getByRole("button", { name: "3. çeyrek, mali 2027" }))
    .toHaveAttribute("aria-pressed", "true")
})
test("knows the periods of a year that begins in April", async () => {
  await show()
  const press = (name: string) => page.getByRole("button", { name, exact: true }).click()
  await press("2. çeyrek, mali 2027")
  expect(last()).toEqual({ from: "2026-07-01", to: "2026-09-30" })
  await expect.element(page.getByRole("grid", { name: "Eylül 2026" })).toBeVisible()
  await press("Mali 2026")
  expect(last()).toEqual({ from: "2025-04-01", to: "2026-03-31" })
  await press("Mali 2027, bugüne kadar")
  expect(last()).toEqual({ from: "2026-04-01", to: "2026-12-28" })
  await press("Son 30 gün")
  expect(last()).toEqual({ from: "2026-11-29", to: "2026-12-28" })
})
test("an end is pulled, and the middle takes the whole range along", async () => {
  await show()
  pull(day("2026-12-11"), middle(day("2026-12-18")))
  expect(last()).toEqual({ from: "2026-12-07", to: "2026-12-18" })
  await settle()
  pull(day("2026-12-07"), middle(day("2026-11-30")))
  expect(last()).toEqual({ from: "2026-11-30", to: "2026-12-18" })
  await settle()
  pull(day("2026-12-09"), middle(day("2026-12-11")))
  expect(last()).toEqual({ from: "2026-12-02", to: "2026-12-20" })
})
test("two presses make a range, in whichever order", async () => {
  await show()
  await userEvent.click(day("2026-12-22"))
  expect(last()).toEqual({ from: "2026-12-22", to: "2026-12-22" })
  await userEvent.click(day("2026-12-15"))
  expect(last()).toEqual({ from: "2026-12-15", to: "2026-12-22" })
  await userEvent.click(day("2026-12-17"))
  expect(last()).toEqual({ from: "2026-12-17", to: "2026-12-17" })
})
test("the keyboard goes from day to day, over the end of a month, and Shift pulls an end", async () => {
  await show()
  day("2026-12-11").focus()
  await userEvent.keyboard("{Shift>}{ArrowDown}{ArrowRight}{/Shift}")
  expect(last()).toEqual({ from: "2026-12-07", to: "2026-12-19" })
  await userEvent.keyboard("{PageDown}")
  await expect.element(page.getByRole("gridcell", { name: "19 Ocak 2027 Salı" })).toHaveFocus()
  await userEvent.keyboard("{Enter}{ArrowUp}{Enter}")
  expect(last()).toEqual({ from: "2027-01-12", to: "2027-01-19" })
})
test.each([undefined, "rtl"] as const)("the strip moves whole months, dir=%s", async (dir) => {
  await show({ value: { from: "2026-10-01", to: "2026-12-31" }, dir })
  const strip = page.getByRole("slider", { name: "Aralığın tamamını kaydır" })
  ;(strip.element() as HTMLElement).focus()
  await userEvent.keyboard(dir ? "{ArrowRight}" : "{ArrowLeft}")
  expect(last()).toEqual({ from: "2026-09-01", to: "2026-11-30" })
  await settle()
  const { clientX, clientY } = middle(strip.element())
  const month = strip.element().parentElement!.getBoundingClientRect().width / 24
  pull(strip.element(), { clientX: clientX + month * (dir ? -1 : 1), clientY })
  expect(last()).toEqual({ from: "2026-10-01", to: "2026-12-31" })
})
test("nothing goes past the last day that is allowed", async () => {
  await show({ max: "2026-12-28" })
  await page.getByRole("button", { name: "Bu ay" }).click()
  expect(last()).toEqual({ from: "2026-12-01", to: "2026-12-28" })
  await expect
    .element(page.getByRole("gridcell", { name: "30 Aralık 2026 Çarşamba" }))
    .toHaveAttribute("aria-disabled", "true")
  pull(day("2026-12-10"), middle(day("2026-12-20")))
  expect(last()).toEqual({ from: "2026-12-01", to: "2026-12-28" })
})
test("a long name of a period goes on in a second line, and nothing moves when it is chosen", async () => {
  const name = "2027 mali yılının bugüne kadar geçen bölümü"
  await show({ choices: [{ name, range: { from: "2026-05-01", to: "2026-08-14" } }] })
  const button = page.getByRole("button", { name }).element() as HTMLElement
  const text = button.querySelector("[title]")!
  expect(text.scrollWidth).toBeLessThanOrEqual(text.clientWidth)
  const before = button.getBoundingClientRect()
  expect(before.height).toBeGreaterThan(40)
  expect(button.scrollHeight).toBeLessThanOrEqual(button.clientHeight)
  await userEvent.click(button)
  await settle()
  expect(button).toHaveAttribute("aria-pressed", "true")
  const { width, height } = button.getBoundingClientRect()
  expect([width, height]).toEqual([before.width, before.height])
})
test("with room for one month it shows the one in which the range ends", async () => {
  await page.viewport(390, 800)
  await show()
  await expect.element(page.getByRole("grid", { name: "Aralık 2026" })).toBeVisible()
  expect(page.getByRole("grid", { name: "Kasım 2026" }).elements()).toHaveLength(0)
  day("2026-12-07").focus()
  await userEvent.keyboard("{PageUp}")
  await expect.element(page.getByRole("gridcell", { name: "7 Kasım 2026 Cumartesi" })).toHaveFocus()
})
test.each(["light", "dark"])("accessible in %s theme", async (theme) => {
  setTheme(theme)
  await show({ max: "2026-12-28" })
  await expectNoAxeViolations(document.body)
})

import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"

import { TrendCell, type TrendRow, TrendTable, type TrendTableProps } from "./trend-cell"

const steps = ["Ocak", "Şubat", "Mart", "Nisan"]
const rows: TrendRow[] = [
  { id: "yol", name: "Nakliye", values: [100, 110, 130, 150], note: "Temmuzdan beri artıyor." },
  { id: "enerji", name: "Enerji", values: [200, 180, 160, 150], note: "Kışı izliyor." },
  { id: "kira", name: "Kira", values: [80, 80, 80, 80] },
]
function Example({ onChange, ...props }: Partial<TrendTableProps> & { onChange?: (id: string) => void }) {
  const [value, setValue] = React.useState("yol")
  return (
    <div className="w-[56rem]">
      <TrendTable
        label="Türüne göre maliyet"
        rows={rows}
        steps={steps}
        format={(amount) => `${amount} lira`}
        locale="tr"
        value={value}
        onValueChange={(id) => {
          setValue(id)
          onChange?.(id)
        }}
        {...props}
      />
    </div>
  )
}
const row = (name: RegExp) => page.getByRole("radio", { name })
const table = () => document.querySelector<HTMLElement>("[data-slot=trend-table]")!

test("each row says its name, its last number and how much it changed", async () => {
  await render(<Example />)
  await expect.element(row(/^Nakliye 150 lira \+%50/)).toBeChecked()
  await expect.element(row(/^Enerji 150 lira -%25/)).toBeVisible()
  await expect.element(row(/^Kira 80 lira %0/)).toBeVisible()
})
test("a chosen row is drawn large, with what happened", async () => {
  const onChange = vi.fn()
  await render(<Example onChange={onChange} />)
  expect(table().textContent).toContain("Temmuzdan beri artıyor.")
  await row(/Enerji/).click()
  expect(onChange).toHaveBeenCalledExactlyOnceWith("enerji")
  await expect.element(row(/Enerji/)).toBeChecked()
  await expect.poll(() => table().textContent).toContain("Kışı izliyor.")
  await row(/Enerji/).click()
  expect(onChange).toHaveBeenCalledTimes(1)
})
test("choosing moves nothing in the list", async () => {
  await render(<Example />)
  await settle()
  const places = () =>
    page
      .getByRole("radio")
      .elements()
      .map((one) => one.getBoundingClientRect().top)
  const before = places()
  await row(/Kira/).click()
  await settle()
  expect(places()).toEqual(before)
})
test("the arrow keys go through the rows, and Tab stops once", async () => {
  await render(<Example />)
  await userEvent.keyboard("{Tab}")
  expect(document.activeElement).toBe(row(/Nakliye/).element())
  await userEvent.keyboard("{ArrowDown}")
  await expect.element(row(/Enerji/)).toBeChecked()
  expect(document.activeElement).toBe(row(/Enerji/).element())
  expect(
    page
      .getByRole("radio")
      .elements()
      .filter((one) => (one as HTMLElement).tabIndex === 0),
  ).toHaveLength(1)
})
test("the pointer over the large line says the number of that month", async () => {
  await render(<Example />)
  await settle()
  const field = document.querySelector("[data-slot=trend-table] svg.fill-none.size-full")!.parentElement!
  const { left, top, width } = field.getBoundingClientRect()
  field.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX: left + width / 3, clientY: top + 20 }))
  await expect.poll(() => table().textContent).toContain("Şubat")
  await expect.poll(() => table().textContent).toContain("110 lira")
})
test("a cell keeps the peaks of a very long line, and can hold nothing", async () => {
  const many = Array.from({ length: 5000 }, (_, at) => (at === 2501 ? 900 : at % 7))
  await render(
    <>
      <TrendCell values={many} data-testid="many" />
      <TrendCell values={[]} data-testid="none" />
      <TrendCell values={[7]} data-testid="one" />
    </>,
  )
  const path = page.getByTestId("many").element().querySelector("path")!.getAttribute("d")!
  expect(path.length).toBeLessThan(6000)
  expect(Math.min(...path.match(/-?[\d.]+/g)!.map(Number))).toBeLessThan(12)
  expect(document.body.innerHTML).not.toContain("NaN")
})
test("with no rows it says so, and while it waits, it does not", async () => {
  const { rerender } = await render(<Example rows={[]} empty="Kayıt yok." />)
  expect(table().textContent).toBe("Kayıt yok.")
  await rerender(<Example rows={[]} empty="Kayıt yok." pending />)
  expect(table().getAttribute("aria-busy")).toBe("true")
  expect(table().textContent).toBe("")
})
test.each(["light", "dark"])("has no accessibility violations in %s", async (theme) => {
  setTheme(theme)
  const { container } = await render(<Example />)
  await settle()
  await expectNoAxeViolations(container)
})

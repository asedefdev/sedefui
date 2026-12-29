import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"

import { type DayRange, YearDays, type YearDaysLabels, type YearDaysProps } from "./year-days"

/** Ten on every day of 2026, and a hundred on Friday 13 March. */
const values = Object.fromEntries(
  Array.from({ length: 365 }, (_, at) => {
    const day = new Date(Date.UTC(2026, 0, 1 + at)).toISOString().slice(0, 10)
    return [day, day === "2026-03-13" ? 100 : 10]
  }),
)
const labels: YearDaysLabels = {
  all: "Yıl",
  unit: "fatura",
  take: (name) => `${name} seç`,
  heaviest: ({ day, value }) => `En yoğun: ${day}, ${value}`,
  share: ({ share, times }) => `${share}, ${times} kat`,
  off: "Tatil",
  most: (count) => `günde ${count}`,
}
function Example({
  first,
  onChange,
  dir,
  width = 900,
  ...props
}: Partial<YearDaysProps> & { first?: DayRange; onChange?: (days?: DayRange) => void; width?: number }) {
  const [value, setValue] = React.useState(first)
  return (
    <div dir={dir} style={{ width }}>
      <YearDays
        label="Gelen faturalar"
        from="2026-01"
        values={values}
        closed={[{ day: "2026-01-01", name: "Yılbaşı" }]}
        format={String}
        locale="en-GB"
        labels={labels}
        value={value}
        onValueChange={(days) => {
          setValue(days)
          onChange?.(days)
        }}
        {...props}
      />
    </div>
  )
}
const figure = () => page.getByRole("figure", { name: "Gelen faturalar" })
const grid = () => page.getByRole("grid")
const said = () => figure().element().textContent
const day = (id: string) => grid().element().querySelector<HTMLElement>(`[id$="${id}"]`)!
/** Presses on one day and lets go over another. */
async function pull(from: string, to = from) {
  const capture = vi.spyOn(HTMLElement.prototype, "setPointerCapture").mockImplementation(() => {})
  const send = (type: string, id: string) => {
    const { left, top, width, height } = day(id).getBoundingClientRect()
    grid()
      .element()
      .dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          pointerId: 1,
          button: 0,
          clientX: left + width / 2,
          clientY: top + height / 2,
        }),
      )
  }
  send("pointerdown", from)
  await new Promise(requestAnimationFrame)
  if (to !== from) send("pointermove", to)
  send("pointerup", to)
  await new Promise(requestAnimationFrame)
  capture.mockRestore()
}
const march = { from: "2026-03-01", to: "2026-03-31" }

test("without a choice it is the whole year, and it names the heaviest day", async () => {
  await render(<Example />)
  await expect.poll(said).toContain("January – December 20263740")
  expect(said()).toContain("En yoğun: Friday 13 March, 100")
})
test("a month is taken by its name, and given back by the same press", async () => {
  const onChange = vi.fn()
  await render(<Example onChange={onChange} />)
  await page.getByRole("button", { name: "Mar" }).click()
  expect(onChange).toHaveBeenLastCalledWith(march)
  await expect.poll(said).toContain("March 2026400")
  await page.getByRole("button", { name: "Mar" }).click()
  expect(onChange).toHaveBeenLastCalledWith(undefined)
})
test("a press takes the week, over the end of a month, and a second one the day", async () => {
  const onChange = vi.fn()
  await render(<Example onChange={onChange} />)
  await pull("2026-04-01")
  expect(onChange).toHaveBeenLastCalledWith({ from: "2026-03-30", to: "2026-04-05" })
  await pull("2026-04-01")
  expect(onChange).toHaveBeenLastCalledWith({ from: "2026-04-01", to: "2026-04-01" })
})
test.each(["ltr", "rtl"])("the plate is pulled from one day to another, also backwards, dir=%s", async (dir) => {
  const onChange = vi.fn()
  await render(<Example dir={dir} onChange={onChange} />)
  await pull("2026-03-10", "2026-05-06")
  expect(onChange).toHaveBeenLastCalledWith({ from: "2026-03-10", to: "2026-05-06" })
  await pull("2026-05-06", "2026-05-02")
  expect(onChange).toHaveBeenLastCalledWith({ from: "2026-05-02", to: "2026-05-06" })
})
test("the keyboard goes by weeks and months, adds days, and takes the year again", async () => {
  const onChange = vi.fn()
  await render(<Example onChange={onChange} />)
  grid().element().focus()
  await userEvent.keyboard("{ArrowRight}")
  // The year begins on a Thursday, and nothing before it belongs to it.
  expect(onChange).toHaveBeenLastCalledWith({ from: "2026-01-01", to: "2026-01-04" })
  await userEvent.keyboard("{ArrowRight}")
  expect(onChange).toHaveBeenLastCalledWith({ from: "2026-01-05", to: "2026-01-11" })
  await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}")
  expect(onChange).toHaveBeenLastCalledWith({ from: "2026-01-05", to: "2026-01-12" })
  await userEvent.keyboard("{ArrowDown}{ArrowDown}")
  expect(onChange).toHaveBeenLastCalledWith(march)
  await userEvent.keyboard("{Escape}")
  expect(onChange).toHaveBeenLastCalledWith(undefined)
})
test("from right to left the arrow to the left goes on", async () => {
  const onChange = vi.fn()
  await render(<Example dir="rtl" first={{ from: "2026-01-05", to: "2026-01-11" }} onChange={onChange} />)
  grid().element().focus()
  await userEvent.keyboard("{ArrowLeft}")
  expect(onChange).toHaveBeenLastCalledWith({ from: "2026-01-12", to: "2026-01-18" })
})
test("a day says its holiday, and one that nobody knows is no zero", async () => {
  await render(<Example values={{ "2026-01-01": 4 }} first={{ from: "2026-01-01", to: "2026-01-01" }} />)
  expect(day("2026-01-01").ariaLabel).toBe("Thursday 1 January, Yılbaşı, 4 fatura")
  expect(day("2026-01-02").ariaLabel).toBe("Friday 2 January, –")
  await expect.poll(said).toContain("Thursday 1 January, Yılbaşı")
})
test("a year can begin in April, and in little room a row is high enough for a finger", async () => {
  await render(<Example from="2026-04" width={320} />)
  const rows = page.getByRole("row").elements()
  expect(rows).toHaveLength(12)
  expect(rows[0]!.ariaLabel).toBe("April 2026")
  expect(rows[11]!.ariaLabel).toBe("March 2027")
  expect(rows[0]!.getBoundingClientRect().height).toBeGreaterThanOrEqual(40)
  expect(figure().element().scrollWidth).toBeLessThanOrEqual(320)
})
test("without any amounts nothing breaks", async () => {
  await render(<Example values={{}} />)
  await expect.poll(said).toContain("0fatura")
  expect(document.body.innerHTML).not.toMatch(/NaN|Infinity/)
})
test.each(["light", "dark"])("has no accessibility violations in %s", async (theme) => {
  setTheme(theme)
  const { container } = await render(<Example first={march} />)
  await settle()
  await expectNoAxeViolations(container)
})

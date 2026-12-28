import * as React from "react"
import { DirectionProvider } from "@base-ui/react/direction-provider"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"
import { Chart, type ChartBar, ChartNote, type ChartRange } from "./chart"

const bars = Array.from({ length: 10 }, (_, index): ChartBar => ({
  id: String(index),
  label: `${index + 1}. hafta`,
  value: (index + 1) * 100,
  before: 400,
}))
const labels = {
  now: "Bu yıl",
  before: "Geçen yıl",
  bar: "Hafta",
  from: "İlk hafta",
  to: "Son hafta",
  table: "Tablo olarak göster",
}
const lira = (value: number) => `${value} lira`
const shared = { label: "Haftalık ciro", format: String, formatFull: lira, labels }
interface ExampleProps {
  dir?: "rtl"
  onChange?: (range: ChartRange) => void
  onCommitted?: (range: ChartRange) => void
  children?: React.ReactNode
}
function Example({ dir, onChange = () => {}, onCommitted, children }: ExampleProps) {
  const [range, setRange] = React.useState<ChartRange>([4, 8])
  return (
    <DirectionProvider direction={dir ?? "ltr"}>
      <div dir={dir} style={{ width: "40rem" }}>
        <Chart
          {...shared}
          bars={bars}
          range={range}
          onRangeChange={(next) => {
            setRange(next)
            onChange(next)
          }}
          onRangeCommitted={onCommitted}
          summary={`${range[1] - range[0]} hafta`}
          marks={[
            { at: 0, label: "Ocak" },
            { at: 5, label: "Şubat" },
          ]}
        >
          {children}
        </Chart>
      </div>
    </DirectionProvider>
  )
}
const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=${name}]`)!
const all = (name: string) => [...document.querySelectorAll<HTMLElement>(`[data-slot=${name}]`)]
const edge = (name: string) => page.getByRole("slider", { name })
const toggle = () => page.getByRole("button", { name: "Tablo olarak göster" })
/** The point at so many bars from where reading begins. */
function fire(type: string, at: number, target: EventTarget, buttons = 1) {
  const box = slot("chart-bars").getBoundingClientRect()
  const isRight = getComputedStyle(slot("chart-bars")).direction === "rtl"
  const clientX = isRight ? box.right - (at / 10) * box.width : box.left + (at / 10) * box.width
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerId: 1,
      button: 0,
      buttons,
      clientX,
      clientY: box.top + box.height / 2,
    }),
  )
}
const frame = () => new Promise(requestAnimationFrame)

test("the plate lies under its bars, and the edges say which they are", async () => {
  await render(<Example />)
  await settle()
  expect(all("chart-bar").map((bar) => bar.hasAttribute("data-in"))).toEqual(
    bars.map((_, index) => index >= 4 && index < 8),
  )
  const [plate, first, last] = [slot("chart-plate"), all("chart-bar")[4]!, all("chart-bar")[7]!].map((one) =>
    one.getBoundingClientRect(),
  )
  expect(plate!.left).toBeLessThanOrEqual(first!.left)
  expect(plate!.right).toBeGreaterThanOrEqual(last!.right)
  await expect.element(edge("İlk hafta")).toHaveAttribute("aria-valuetext", "5. hafta, 500 lira")
  await expect.element(edge("Son hafta")).toHaveAttribute("aria-valuetext", "8. hafta, 800 lira")
})
test("the arrow keys move an edge, and it never passes the other one", async () => {
  const [onChange, onCommitted] = [vi.fn(), vi.fn()]
  await render(<Example onChange={onChange} onCommitted={onCommitted} />)
  edge("Son hafta").element().focus()
  await userEvent.keyboard("{ArrowRight}")
  expect(onChange).toHaveBeenLastCalledWith([4, 9])
  expect(onCommitted).toHaveBeenLastCalledWith([4, 9])
  edge("İlk hafta").element().focus()
  await userEvent.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}")
  expect(onChange).toHaveBeenLastCalledWith([8, 9])
})
test.each([undefined, "rtl"] as const)(
  "the middle moves the plate as a whole and stops at the ends, dir=%s",
  async (dir) => {
    const [onChange, onCommitted] = [vi.fn(), vi.fn()]
    await render(<Example dir={dir} onChange={onChange} onCommitted={onCommitted} />)
    await settle()
    const hold = slot("chart-hold")
    hold.setPointerCapture = () => {}
    fire("pointerdown", 6, hold)
    for (const at of [5, 4]) {
      fire("pointermove", at, hold)
      await frame()
    }
    expect(onChange).toHaveBeenLastCalledWith([2, 6])
    expect(onCommitted).not.toHaveBeenCalled()
    fire("pointermove", 0, hold)
    await frame()
    expect(onChange).toHaveBeenLastCalledWith([0, 4])
    fire("pointerup", 0, hold, 0)
    expect(onCommitted.mock.calls).toEqual([[[0, 4]]])
    await settle()
    const [bed, plate] = [slot("chart-plot"), slot("chart-plate")].map((one) => one.getBoundingClientRect())
    expect(dir ? bed!.right - plate!.right : plate!.left - bed!.left).toBeLessThan(8)
  },
)
test("a pull that is broken off puts the plate back", async () => {
  const [onChange, onCommitted] = [vi.fn(), vi.fn()]
  await render(<Example onChange={onChange} onCommitted={onCommitted} />)
  await settle()
  const hold = slot("chart-hold")
  hold.setPointerCapture = () => {}
  fire("pointerdown", 6, hold)
  fire("pointermove", 7, hold)
  await frame()
  fire("pointercancel", 7, hold, 0)
  expect(onChange).toHaveBeenLastCalledWith([4, 8])
  expect(onCommitted).not.toHaveBeenCalled()
})
test.each([undefined, "rtl"] as const)(
  "the line above says what the pointer is on, and nothing moves, dir=%s",
  async (dir) => {
    await render(<Example dir={dir} />)
    await settle()
    const top = slot("chart-plot").getBoundingClientRect().top
    expect(slot("chart-summary").textContent).toBe("4 hafta")
    fire("pointermove", 1.5, slot("chart-plot"), 0)
    await expect.poll(() => slot("chart-summary").textContent).toContain("2. hafta 200 lira")
    expect(slot("chart-summary").textContent).toContain("Geçen yıl 400 lira")
    expect(slot("chart-plot").getBoundingClientRect().top).toBe(top)
  },
)
test("the same numbers are there as a table, in the same place", async () => {
  await render(<Example />)
  await settle()
  expect(slot("chart-table").inert).toBe(true)
  const height = slot("chart").offsetHeight
  await toggle().click()
  await settle()
  await expect.element(toggle()).toHaveAttribute("aria-pressed", "true")
  expect(
    page
      .getByRole("row")
      .elements()
      .map((one) => (one as HTMLElement).innerText.split(/\s*\t\s*|\n+/).filter(Boolean)),
  ).toEqual([
    ["Hafta", "Bu yıl", "Geçen yıl"],
    ...[5, 6, 7, 8].map((week) => [`${week}. hafta`, `${week * 100} lira`, "400 lira"]),
  ])
  expect(slot("chart-table").inert).toBe(false)
  expect(slot("chart-control").closest("[inert]")).not.toBeNull()
  expect(slot("chart").offsetHeight).toBe(height)
  await toggle().click()
  expect(slot("chart-control").closest("[inert]")).toBeNull()
})
test("bars less than nothing go down from zero", async () => {
  await render(
    <div className="w-96">
      <Chart
        {...shared}
        bars={[
          { id: "a", label: "a", value: 300 },
          { id: "b", label: "b", value: -200 },
        ]}
      />
    </div>,
  )
  await settle()
  const [up, down] = all("chart-bar").map((bar) => bar.lastElementChild!.getBoundingClientRect())
  expect(up!.bottom).toBeCloseTo(down!.top, 0)
  expect(down!.height / up!.height).toBeCloseTo(2 / 3, 1)
  expect(down!.bottom).toBeLessThanOrEqual(slot("chart-plot").getBoundingClientRect().bottom)
  expect(slot("chart-scale").textContent).toContain("-200")
})
test("without a range there is no plate and every bar is dark", async () => {
  await render(
    <div className="w-96">
      <Chart {...shared} bars={bars} />
    </div>,
  )
  await settle()
  expect(slot("chart-plate").hasAttribute("data-on")).toBe(false)
  expect(all("chart-bar").every((bar) => bar.hasAttribute("data-in"))).toBe(true)
  await expect.element(page.getByRole("slider")).not.toBeInTheDocument()
})
test("while new numbers are on their way the old bars stay, and the size stays when there are none", async () => {
  const at = (rest: Partial<React.ComponentProps<typeof Chart>>) => (
    <div className="w-96">
      <Chart {...shared} bars={bars} {...rest} />
    </div>
  )
  const view = await render(at({}))
  const height = slot("chart-plot").offsetHeight
  await view.rerender(at({ pending: true }))
  await expect.element(page.getByRole("figure")).toHaveAttribute("aria-busy", "true")
  expect(all("chart-bar")).toHaveLength(10)
  await view.rerender(at({ bars: [], empty: "Satış yok" }))
  await expect.element(page.getByText("Satış yok")).toBeVisible()
  expect(slot("chart-plot").offsetHeight).toBe(height)
})
test("equal and empty amounts do not break the scale", async () => {
  await render(
    <div className="w-96">
      <Chart {...shared} bars={[{ id: "a", label: "a", value: 0 }]} />
    </div>,
  )
  expect(document.body.innerHTML).not.toMatch(/NaN|Infinity/)
})
test.each([undefined, "rtl"] as const)("a note stands over its bar and opens, dir=%s", async (dir) => {
  await render(
    <Example dir={dir}>
      <ChartNote at={6} label="Ajan 7. haftada bir şey fark etti">
        <p>Bir müşteri çok aldı.</p>
      </ChartNote>
    </Example>,
  )
  await settle()
  const [note, bar] = [slot("chart-note"), all("chart-bar")[6]!].map((one) => one.getBoundingClientRect())
  expect(note!.left + note!.width / 2).toBeCloseTo(bar!.left + bar!.width / 2, 0)
  await page.getByRole("button", { name: /Ajan 7/ }).click()
  await expect.element(page.getByText("Bir müşteri çok aldı.")).toBeVisible()
})
test("a note outside a chart says what is wrong", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {})
  await expect(
    render(
      <ChartNote at={0} label="a">
        a
      </ChartNote>,
    ),
  ).rejects.toThrow("inside")
})
test.each(["light", "dark"])("has no accessibility violations in %s", async (theme) => {
  setTheme(theme)
  await render(
    <Example>
      <ChartNote at={6} label="Ajan bir şey fark etti">
        a
      </ChartNote>
    </Example>,
  )
  await settle()
  await expectNoAxeViolations(document.body)
  await toggle().click()
  await settle()
  await expectNoAxeViolations(document.body)
})

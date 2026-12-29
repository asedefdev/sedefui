import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"

import { type ComparedLine, CompareLines, type CompareLinesLabels, type CompareLinesProps } from "./compare-lines"

const day = (at: number) => new Date(Date.UTC(2026, 0, 5 + at * 7)).toISOString().slice(0, 10)
const dates = Array.from({ length: 11 }, (_, at) => day(at))
const rising = (id: string, name: string, from: number, step: number, opened = 0): ComparedLine => ({
  id,
  name,
  values: dates.map((_, at) => (at < opened ? undefined : from + step * at)),
})
const lines = [rising("i", "İzmir", 100, 10), rising("h", "Hamburg", 500, 5), rising("p", "Porto", 50, 10, 5)]
const labels: CompareLinesLabels = {
  amounts: "Tutar",
  change: "Aynı başlangıç",
  by: "Karşılaştırma",
  start: "Başlangıç",
  at: (date, since) => `${date} haftası${since ? `, ${since} gününe göre` : ""}`,
  rank: ({ place, count }) => `${place}/${count}`,
  date: "Hafta",
}
function Example({
  dir,
  width = 800,
  from,
  onChange,
  onStart,
  ...props
}: Partial<CompareLinesProps> & {
  width?: number
  from?: number
  onChange?: (id: string) => void
  onStart?: (start?: number) => void
}) {
  const [value, setValue] = React.useState("i")
  const [start, setStart] = React.useState(from)
  return (
    <div dir={dir} style={{ width }}>
      <CompareLines
        label="Sipariş"
        dates={dates}
        lines={lines}
        format={(value) => `${Math.round(value)} lira`}
        locale="en-GB"
        labels={labels}
        value={value}
        onValueChange={(id) => {
          setValue(id)
          onChange?.(id)
        }}
        start={start}
        onStartChange={(next) => {
          setStart(next)
          onStart?.(next)
        }}
        {...props}
      />
    </div>
  )
}
const figure = () => page.getByRole("figure", { name: "Sipariş" })
const said = () => figure().element().textContent
const name = (text: RegExp) => page.getByRole("radio", { name: text })
const handle = () => page.getByRole("slider", { name: "Başlangıç" })

test("a press on a name brings its line to the front, with its number and its place", async () => {
  const onChange = vi.fn()
  await render(<Example onChange={onChange} />)
  await expect.poll(said).toContain("Sipariş, İzmir200 lira2/3")
  await name(/^Hamburg/).click()
  expect(onChange).toHaveBeenCalledWith("h")
  await expect.poll(said).toContain("Sipariş, Hamburg550 lira1/3")
})
test("the names stand in the order of the lines, and the arrow keys follow it", async () => {
  const onChange = vi.fn()
  await render(<Example onChange={onChange} />)
  await expect.element(name(/^İzmir/)).toBeVisible()
  name(/^İzmir/)
    .element()
    .focus()
  await userEvent.keyboard("{ArrowUp}")
  expect(onChange).toHaveBeenLastCalledWith("h")
  await userEvent.keyboard("{ArrowDown}{ArrowDown}")
  expect(onChange).toHaveBeenLastCalledWith("p")
})
test("from the same start each says how much it changed, and a late one begins on its own first day", async () => {
  const onStart = vi.fn()
  await render(<Example onStart={onStart} />)
  await page.getByText("Aynı başlangıç").click()
  expect(onStart).toHaveBeenLastCalledWith(0)
  await expect.poll(said).toContain("+100%1/3")
  // 100 on its first day, 150 on the last one.
  await expect.element(name(/^Porto/)).toHaveTextContent("Porto+50%")
  await name(/^Porto/).click()
  await expect.poll(said).toContain("9 February gününe göre")
  await page.getByText("Tutar", { exact: true }).click()
  expect(onStart).toHaveBeenLastCalledWith(undefined)
})
test.each([
  ["ltr", "{ArrowRight}"],
  ["rtl", "{ArrowLeft}"],
])("the keyboard moves the start, dir=%s", async (dir, key) => {
  const onStart = vi.fn()
  await render(<Example dir={dir} from={2} onStart={onStart} />)
  await expect.element(handle()).toHaveAttribute("aria-valuetext", "19 January")
  handle().element().focus()
  await userEvent.keyboard(key)
  expect(onStart).toHaveBeenLastCalledWith(3)
  await userEvent.keyboard("{End}")
  // One date has to be left to compare with.
  expect(onStart).toHaveBeenLastCalledWith(9)
})
test("the pointer pulls the start", async () => {
  const onStart = vi.fn()
  await render(<Example from={5} onStart={onStart} />)
  await settle()
  const box = handle().element().getBoundingClientRect()
  const send = (type: string, x: number) =>
    handle()
      .element()
      .dispatchEvent(
        new PointerEvent(type, { bubbles: true, pointerId: 1, button: 0, clientX: x, clientY: box.top + 50 }),
      )
  const capture = vi.spyOn(HTMLElement.prototype, "setPointerCapture").mockImplementation(() => {})
  send("pointerdown", box.left + 20)
  await new Promise(requestAnimationFrame)
  send("pointermove", box.left - 100)
  send("pointerup", box.left - 100)
  capture.mockRestore()
  expect(onStart.mock.lastCall![0]).toBeLessThan(5)
})
test.each([800, 320])("twelve names lie beside each other and not on each other, %s wide", async (width) => {
  const many = Array.from({ length: 12 }, (_, at) => rising(`${at}`, `Şube ${at}`, 100 + at, 1))
  await render(<Example lines={many} width={width} />)
  await expect.element(name(/^Şube 11/)).toBeVisible()
  const boxes = () =>
    page
      .getByRole("radiogroup", { name: "Sipariş" })
      .getByRole("radio")
      .elements()
      .map((one) => one.getBoundingClientRect())
      .sort((a, b) => a.top - b.top)
  const gaps = () =>
    boxes()
      .slice(1)
      .map((box, index) => box.top - boxes()[index]!.bottom)
  await expect.poll(() => Math.min(...gaps())).toBeGreaterThan(-0.5)
  expect(boxes()).toHaveLength(12)
  expect(boxes()[0]!.height).toBeGreaterThanOrEqual(width < 520 ? 40 : 24)
})
test("a press on the drawing takes the nearest line", async () => {
  const onChange = vi.fn()
  await render(<Example onChange={onChange} />)
  await expect.element(name(/^Hamburg/)).toBeVisible()
  const plot = figure().element().querySelector("svg.absolute")!.parentElement!
  const hamburg = name(/^Hamburg/)
    .element()
    .getBoundingClientRect()
  const { right } = plot.getBoundingClientRect()
  plot.dispatchEvent(
    new MouseEvent("click", { bubbles: true, clientX: right - 1, clientY: hamburg.top + hamburg.height / 2 }),
  )
  expect(onChange).toHaveBeenLastCalledWith("h")
})
test("whoever loses less than at the start has risen", async () => {
  await render(<Example lines={[rising("i", "İzmir", -100, 5), rising("h", "Hamburg", 100, 2)]} from={0} />)
  await expect.poll(said).toContain("İzmir+50%1/2")
})
test("the numbers stand in a table, and what nobody knows is a dash", async () => {
  await render(<Example />)
  const rows = page.getByRole("row").elements()
  expect(rows).toHaveLength(12)
  expect(rows[1]!.textContent).toBe("5 January100 lira500 lira–")
})
test("with nothing in it, it says so, and while it waits, it does not", async () => {
  const { rerender } = await render(<Example lines={[]} empty="Şube yok." />)
  await expect.poll(said).toContain("Şube yok.")
  await rerender(<Example lines={[]} empty="Şube yok." pending />)
  await expect.element(figure()).toHaveAttribute("aria-busy", "true")
  expect(said()).not.toContain("Şube yok.")
})
test.each(["light", "dark"])("has no accessibility violations in %s", async (theme) => {
  setTheme(theme)
  const { container } = await render(<Example from={3} />)
  await settle()
  await expectNoAxeViolations(container)
})

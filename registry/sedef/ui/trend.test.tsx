import * as React from "react"
import { expect, test, vi } from "vitest"
import { page, userEvent } from "vitest/browser"
import { render } from "vitest-browser-react"
import { settle } from "@/registry/test/animations"
import { expectNoAxeViolations } from "@/registry/test/axe"
import { setTheme } from "@/registry/test/theme"

import { Trend, type TrendGuess, type TrendLabels, type TrendProps } from "./trend"

const day = (at: number) => new Date(Date.UTC(2026, 0, 5 + at * 7)).toISOString().slice(0, 10)
/** Ten weeks that go up by ten, and one that nobody expected. */
const points = Array.from({ length: 10 }, (_, at) => ({ date: day(at), value: at === 6 ? 400 : 100 + at * 10 }))
const ahead = [day(10), day(11), day(12)]
const guess = (at: number, known: number): TrendGuess | undefined =>
  known < 3 ? undefined : { value: 100 + at * 10, low: 80 + at * 10, high: 120 + at * 10 }
const labels: TrendLabels = {
  known: "Bilinen",
  guess: "Tahmin",
  guessFrom: (date) => `${date} sonrası`,
  strange: (count) => `${count} beklenmedik`,
  at: (date) => `${date} haftası`,
  expectedAt: (date, came) => `${date} için bekleniyor${came ? `, ${came} oldu` : ""}`,
  ahead: ({ date, value, low, high }) => `${date} günü ${value}, ${low} ile ${high} arası`,
  back: ({ date, off }) => `${date} günü tahmin edildi, ${off} yanıldı`,
  edge: "Tahminin başı",
  date: "Hafta",
}
function Example({
  first,
  onChange,
  dir,
  ...props
}: Partial<TrendProps> & { first?: number; onChange?: (known: number) => void }) {
  const [known, setKnown] = React.useState(first ?? points.length)
  return (
    <div dir={dir} className="w-[40rem]">
      <Trend
        label="Giren para"
        points={points}
        ahead={ahead}
        expect={guess}
        format={(value) => `${Math.round(value)} lira`}
        locale="tr"
        labels={labels}
        value={known}
        onValueChange={(next) => {
          setKnown(next)
          onChange?.(next)
        }}
        {...props}
      />
    </div>
  )
}
const edge = () => page.getByRole("slider", { name: "Tahminin başı" })
const figure = () => page.getByRole("figure", { name: "Giren para" })

test("it says the last number, where it goes, and what was not as expected", async () => {
  await render(<Example />)
  await expect.poll(() => figure().element().textContent).toContain("190 lira")
  await expect
    .poll(() => figure().element().textContent)
    .toContain("30 Mart günü 220 lira, 200 lira ile 240 lira arası")
  await expect.poll(() => figure().element().textContent).toContain("1 beklenmedik")
})
test("the keyboard pulls the edge back, and it says how far off the guess was", async () => {
  const onChange = vi.fn()
  await render(<Example onChange={onChange} />)
  edge().element().focus()
  await userEvent.keyboard("{ArrowLeft}")
  expect(onChange).toHaveBeenLastCalledWith(9)
  await expect.element(edge()).toHaveAttribute("aria-valuenow", "9")
  await expect.poll(() => figure().element().textContent).toContain("2 Mar günü tahmin edildi, %0 yanıldı")
  await userEvent.keyboard("{Home}")
  // Before the third week nobody could guess.
  expect(onChange).toHaveBeenLastCalledWith(3)
  await userEvent.keyboard("{End}")
  expect(onChange).toHaveBeenLastCalledWith(10)
})
test("from right to left the same key goes the other way", async () => {
  const onChange = vi.fn()
  await render(<Example dir="rtl" onChange={onChange} />)
  edge().element().focus()
  await userEvent.keyboard("{ArrowRight}")
  expect(onChange).toHaveBeenLastCalledWith(9)
})
test("the pointer pulls the edge", async () => {
  const onChange = vi.fn()
  await render(<Example onChange={onChange} />)
  await settle()
  const box = edge().element().getBoundingClientRect()
  const send = (type: string, x: number) =>
    edge()
      .element()
      .dispatchEvent(
        new PointerEvent(type, { bubbles: true, pointerId: 1, button: 0, clientX: x, clientY: box.top + 50 }),
      )
  const capture = vi.spyOn(HTMLElement.prototype, "setPointerCapture").mockImplementation(() => {})
  send("pointerdown", box.left + 16)
  await new Promise(requestAnimationFrame)
  send("pointermove", box.left - 170)
  send("pointerup", box.left - 170)
  capture.mockRestore()
  expect(onChange.mock.lastCall![0]).toBeLessThan(9)
  expect(onChange.mock.lastCall![0]).toBeGreaterThan(3)
})
test("without onValueChange nothing can be pulled, and without days ahead nothing is guessed", async () => {
  await render(<Example onValueChange={undefined} ahead={[]} />)
  await expect.poll(() => figure().element().textContent).toContain("190 lira")
  expect(edge().query()).toBeNull()
  expect(figure().element().textContent).not.toContain("günü")
})
test("the numbers stand in a table for screen readers", async () => {
  await render(<Example />)
  const rows = page.getByRole("row").elements()
  expect(rows).toHaveLength(1 + 13)
  expect(rows[7]!.textContent).toContain("400 lira160 lira")
  expect(rows.at(-1)!.textContent).toBe("30 Mart220 lira")
})
test("with nothing in it, it says so, and while it waits, it does not", async () => {
  const { rerender } = await render(<Example points={[]} empty="Henüz bir şey girmedi." />)
  await expect.poll(() => figure().element().textContent).toContain("Henüz bir şey girmedi.")
  await rerender(<Example points={[]} empty="Henüz bir şey girmedi." pending />)
  await expect.element(figure()).toHaveAttribute("aria-busy", "true")
  expect(figure().element().textContent).not.toContain("Henüz")
})
test.each([0, 100])("a number that is always %d is a line, too", async (value) => {
  const same = points.map((one) => ({ ...one, value }))
  await render(
    <Example points={same} expect={(_, known) => (known < 3 ? undefined : { value, low: value, high: value })} />,
  )
  await expect.poll(() => figure().element().textContent).toContain(`${value} lira`)
  expect(document.body.innerHTML).not.toContain("NaN")
})
test("the guess for a very small number bends as much as it should", async () => {
  const rate = (at: number) => 0.0002 + at * 0.00001
  const small = points.map((one, at) => ({ ...one, value: rate(at) }))
  await render(
    <Example
      points={small}
      expect={(at, known) => (known < 3 ? undefined : { value: rate(at), low: rate(at), high: rate(at) })}
      format={(value) => value.toFixed(6)}
    />,
  )
  // It glides there for a third of a second.
  await new Promise((done) => setTimeout(done, 450))
  // Three weeks and where they begin, each at another height.
  const paths = [...document.querySelectorAll("figure svg path")].map((one) => one.getAttribute("d")!)
  const ends = [...paths.at(-2)!.matchAll(/(\S+)(?=C|$)/g)].map(([end]) => Number(end))
  expect(new Set(ends).size).toBe(4)
})
test("one single point is not a line yet", async () => {
  await render(<Example points={points.slice(0, 1)} ahead={[]} first={1} empty="Henüz çizgi yok." />)
  await expect.poll(() => figure().element().textContent).toContain("Henüz çizgi yok.")
})
test.each(["light", "dark"])("has no accessibility violations in %s", async (theme) => {
  setTheme(theme)
  const { container } = await render(<Example first={8} />)
  await settle()
  await expectNoAxeViolations(container)
})
